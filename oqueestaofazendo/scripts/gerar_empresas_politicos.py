"""
🏢 Empresas e punições dos políticos eleitos — gera JSON estático em dados/empresas/UF.json

Cruza, só com dados abertos oficiais (sem chave, sem IA):
  - TSE (candidaturas 2016-2026): nome completo, nascimento e CPF de quem foi eleito
  - Receita Federal (CNPJ, sócios): empresas em que o político é sócio ou administrador
      * o sócio é reconhecido por NOME COMPLETO + os 6 dígitos do meio do CPF (é o que a Receita publica)
      * empresário individual/MEI: a razão social traz o CPF inteiro
  - CGU (CEIS e CNEP): pessoas e empresas punidas (inclui condenações por improbidade do CNJ)
  - TCU: lista de contas julgadas irregulares com possível implicação eleitoral

O CPF só é usado em memória para cruzar. NUNCA é gravado nos arquivos.
Quem não tem CPF nos dados do TSE (eleitos de 2024 que nunca concorreram antes) fica de fora,
para não confundir com outra pessoa de mesmo nome.

Uso (PowerShell):
  python scripts/gerar_empresas_politicos.py dados/empresas
  python scripts/gerar_empresas_politicos.py dados/empresas --amostra   # só 1 arquivo de cada tipo, para testar
  python scripts/gerar_empresas_politicos.py dados/empresas --sem-estabelecimentos   # pula os ~5 GB de situação/cidade

Só a biblioteca padrão do Python é necessária. Baixa ~7 GB da Receita (fica em cache na pasta temporária).
"""
import base64, csv, io, json, os, re, shutil, sys, tempfile, time, urllib.request, urllib.error, zipfile
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importar_tse import CARGOS, baixar, ler_csv, pessoa, norm  # noqa: E402

UA = "Mozilla/5.0 (compatible; oqueestaofazendo-dados/1.0)"
CACHE = os.path.join(tempfile.gettempdir(), "oqef_cnpj")
RF_SHARE = "gn672Ad4CF8N6TK"  # pasta pública da Receita (arquivos.receitafederal.gov.br/index.php/s/...)
RF_DAV = "https://arquivos.receitafederal.gov.br/public.php/webdav/Dados/Cadastros/CNPJ"
CGU = "https://portaldatransparencia.gov.br/download-de-dados"
TCU = "https://certidoes.apps.tcu.gov.br/api/publico"
ANOS_CPF = [2016, 2018, 2020, 2022, 2024, 2026]  # de 2024 em diante o TSE mascara o CPF; os anos antigos ligam a pessoa


def req(url, data=None, headers=None, method=None, timeout=120):
    h = {"User-Agent": UA, **(headers or {})}
    for tentativa in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h, method=method), timeout=timeout)
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code in (403, 404):
                raise
            if tentativa == 4:
                raise
            time.sleep(5 * (tentativa + 1))


def rf_auth():
    return {"Authorization": "Basic " + base64.b64encode(f"{RF_SHARE}:".encode()).decode()}


def rf_ultimo_mes():
    corpo = req(RF_DAV + "/", headers={**rf_auth(), "Depth": "1"}, method="PROPFIND").read().decode()
    meses = sorted(set(re.findall(r"/CNPJ/(\d{4}-\d{2})/", corpo)))
    if not meses:
        sys.exit("Não achei as pastas da Receita.")
    return meses[-1]


def baixar_arquivo(url, destino, headers=None):
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return destino
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    print(f"  baixando {os.path.basename(destino)} ...", flush=True)
    tmp = destino + ".part"
    for tentativa in range(4):
        try:
            with req(url, headers=headers, timeout=600) as r, open(tmp, "wb") as f:
                shutil.copyfileobj(r, f, 1 << 20)
            zipfile.ZipFile(tmp).close()  # abre para conferir que não veio cortado
            os.replace(tmp, destino)
            return destino
        except (zipfile.BadZipFile, urllib.error.URLError, TimeoutError, ConnectionError) as e:
            print(f"    falhou ({e}), tentando de novo", flush=True)
            time.sleep(10 * (tentativa + 1))
    sys.exit(f"Não consegui baixar {url}")


def linhas_zip(caminho, encoding="latin1"):
    z = zipfile.ZipFile(caminho)
    with z.open(z.namelist()[0]) as f:
        yield from csv.reader(io.TextIOWrapper(f, encoding=encoding, newline=""), delimiter=";")


def so_digitos(s):
    return re.sub(r"\D", "", s or "")


def dv_cnpj(base12):
    def d(nums, pesos):
        s = sum(int(n) * p for n, p in zip(nums, pesos)) % 11
        return "0" if s < 2 else str(11 - s)
    d1 = d(base12, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
    d2 = d(base12 + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
    return base12 + d1 + d2


def data_iso(s):
    s = (s or "").strip()
    if re.fullmatch(r"\d{8}", s):
        return f"{s[:4]}-{s[4:6]}-{s[6:]}" if s != "00000000" else None
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", s)
    return f"{m[3]}-{m[2]}-{m[1]}" if m else None


def curto(s, n=160):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"


# ---------------------------------------------------------------- TSE
def eleitos_tse():
    """sq -> {uf, pessoa}; e pessoa -> CPF (só em memória)."""
    print("TSE: eleitos ...")
    eleitos = {}
    for ano, cargos in CARGOS.items():
        try:
            zp = baixar(f"consulta_cand/consulta_cand_{ano}.zip")
        except urllib.error.HTTPError:
            continue
        for x in ler_csv(zp, f"_{ano}_BRASIL.csv"):
            if x["DS_CARGO"].upper() in cargos and x["DS_SIT_TOT_TURNO"].upper().startswith("ELEITO"):
                eleitos[x["SQ_CANDIDATO"].strip()] = {"uf": x["SG_UF"].strip(), "pessoa": pessoa(x)}
    alvo = {e["pessoa"] for e in eleitos.values() if e["pessoa"]}
    cpf_de = {}
    for ano in ANOS_CPF:
        try:
            zp = baixar(f"consulta_cand/consulta_cand_{ano}.zip")
        except urllib.error.HTTPError:
            print(f"  {ano}: sem arquivo"); continue
        n = 0
        for x in ler_csv(zp, f"_{ano}_BRASIL.csv"):
            k = pessoa(x)
            cpf = so_digitos(x.get("NR_CPF_CANDIDATO"))
            if k in alvo and len(cpf) == 11 and k not in cpf_de:
                cpf_de[k] = cpf; n += 1
        print(f"  {ano}: {n} CPFs novos ligados a eleitos")
    for e in eleitos.values():
        e["cpf"] = cpf_de.get(e["pessoa"])
    com = sum(1 for e in eleitos.values() if e["cpf"])
    print(f"  {len(eleitos)} eleitos, {com} com CPF confirmado ({com * 100 // max(1, len(eleitos))}%)")
    return eleitos


# ---------------------------------------------------------------- Receita
SITUACAO = {"01": "Nula", "02": "Ativa", "03": "Suspensa", "04": "Inapta", "08": "Baixada"}


def titulo_mun(s):
    return " ".join(w if w in ("da", "de", "do", "das", "dos", "e") and i else w.capitalize() for i, w in enumerate(s.lower().split()))


def apagar_se_ci(caminho):
    if os.environ.get("CI"):  # no GitHub Actions o disco é pequeno: apaga cada arquivo depois de ler
        os.remove(caminho)


def receita(eleitos, amostra=False, estab=True):
    mes = rf_ultimo_mes()
    print(f"Receita Federal: CNPJ de {mes}")
    pasta = os.path.join(CACHE, mes)

    def arq(nome):
        return baixar_arquivo(f"{RF_DAV}/{mes}/{nome}", os.path.join(pasta, nome), rf_auth())

    tabela = lambda nome: {c: d for c, d, *_ in linhas_zip(arq(nome))}
    qualif, natur = tabela("Qualificacoes.zip"), tabela("Naturezas.zip")

    por_chave, por_cpf = {}, {}
    for sq, e in eleitos.items():
        if e["cpf"]:
            nome = e["pessoa"].split("|")[0].upper()
            por_chave.setdefault(f"{nome}|{e['cpf'][3:9]}", set()).add(sq)
            por_cpf.setdefault(e["cpf"], set()).add(sq)

    vinculos = {}  # cnpj_basico -> [(sq, qualificação, desde)]
    partes = [1] if amostra else range(10)
    for i in partes:
        n = 0
        for c in linhas_zip(arq(f"Socios{i}.zip")):
            if len(c) < 6 or c[1] != "2":
                continue
            mid = so_digitos(c[3])
            sqs = por_chave.get(f"{norm(c[2]).upper()}|{mid}") if len(mid) == 6 else None
            if sqs:
                for sq in sqs:
                    vinculos.setdefault(c[0], []).append((sq, qualif.get(c[4], "Sócio(a)"), data_iso(c[5])))
                n += 1
        print(f"  Socios{i}: {n} participações de eleitos", flush=True)

    empresas = {}
    for i in partes:
        for c in linhas_zip(arq(f"Empresas{i}.zip")):
            if len(c) < 5:
                continue
            base, razao = c[0], c[1]
            m = re.search(r"(\d{11})\s*$", razao)
            if m and m[1] in por_cpf:  # empresário individual / MEI: o CPF inteiro está na razão social
                for sq in por_cpf[m[1]]:
                    if not any(v[0] == sq for v in vinculos.get(base, [])):
                        vinculos.setdefault(base, []).append((sq, "Titular (empresário individual)", None))
            if base in vinculos:
                try:
                    cap = float(c[4].replace(".", "").replace(",", "."))
                except ValueError:
                    cap = 0.0
                empresas[base] = {"n": re.sub(r"\s*\d{11}\s*$", "", razao).strip(), "nat": natur.get(c[2], ""), "cap": round(cap, 2)}
        print(f"  Empresas{i}: {len(empresas)} empresas de eleitos até agora", flush=True)
        apagar_se_ci(arq(f"Empresas{i}.zip"))

    if estab:  # situação (ativa/baixada), cidade e CNPJ completo da matriz: são ~5 GB, então é opcional
        municipios = tabela("Municipios.zip")
        for i in partes:
            z = arq(f"Estabelecimentos{i}.zip")
            for c in linhas_zip(z):
                if len(c) > 20 and c[3] == "1" and c[0] in empresas:
                    empresas[c[0]].update({"c": c[0] + c[1] + c[2], "sit": SITUACAO.get(c[5], c[5]), "dsit": data_iso(c[6]),
                                           "ini": data_iso(c[10]), "mun": titulo_mun(municipios.get(c[20], "")), "uf": c[19]})
            apagar_se_ci(z)
            print(f"  Estabelecimentos{i}: ok", flush=True)
    return vinculos, empresas, mes


# ---------------------------------------------------------------- CGU
def cgu():
    """CEIS + CNEP do dia mais recente: doc (CPF 11 / CNPJ básico 8) -> [sanções]."""
    pg = req(f"{CGU}/ceis").read().decode("utf-8", "ignore")
    m = re.search(r'"ano"\s*:\s*"(\d{4})"\s*,\s*"mes"\s*:\s*"(\d{2})"\s*,\s*"dia"\s*:\s*"(\d{2})"', pg)
    dia = "".join(m.groups()) if m else date.today().strftime("%Y%m%d")
    print(f"CGU: CEIS e CNEP de {dia}")
    sancoes = {}
    for cad in ("ceis", "cnep"):
        z = baixar_arquivo(f"{CGU}/{cad}/{dia}", os.path.join(CACHE, "cgu", f"{dia}_{cad}.zip"))
        it = linhas_zip(z)
        cab = [norm(h).upper() for h in next(it)]
        col = lambda nome: cab.index(nome)
        i_doc, i_tipo, i_cat = col("CPF OU CNPJ DO SANCIONADO"), col("TIPO DE PESSOA"), col("CATEGORIA DA SANCAO")
        i_ini, i_fim, i_org = col("DATA INICIO SANCAO"), col("DATA FINAL SANCAO"), col("ORGAO SANCIONADOR")
        i_proc, i_fund = col("NUMERO DO PROCESSO"), col("FUNDAMENTACAO LEGAL")
        i_multa = cab.index("VALOR DA MULTA") if "VALOR DA MULTA" in cab else None
        n = 0
        for c in it:
            doc = so_digitos(c[i_doc])
            chave = doc if c[i_tipo] == "F" and len(doc) == 11 else doc[:8] if len(doc) == 14 else None
            if not chave:
                continue
            s = {"cad": cad.upper(), "cat": c[i_cat].strip(), "ini": data_iso(c[i_ini]), "fim": data_iso(c[i_fim]),
                 "org": curto(c[i_org], 120), "proc": c[i_proc].strip(), "fund": curto(c[i_fund], 140)}
            if i_multa is not None and c[i_multa].strip():
                try:
                    s["multa"] = float(c[i_multa].replace(".", "").replace(",", "."))
                except ValueError:
                    pass
            sancoes.setdefault(chave, []).append(s); n += 1
        print(f"  {cad.upper()}: {n} sanções")
    return sancoes, dia


# ---------------------------------------------------------------- TCU
def tcu():
    anos = json.load(req(f"{TCU}/eleicoes/anos"))
    ano = max(int(a["ano"] if isinstance(a, dict) else a) for a in anos) if anos else date.today().year
    print(f"TCU: contas irregulares (lista para a eleição de {ano})")
    lista, pagina = [], 1
    while True:
        d = json.load(req(f"{TCU}/responsaveis-fins-eleitorais-com-paginacao?paginaAtual={pagina}&tamanhoPagina=5000&anoEleicao={ano}",
                          data=b"{}", headers={"Content-Type": "application/json"}, method="POST"))
        lista += d.get("elementos") or []
        if pagina >= (d.get("totalPaginas") or 1):
            break
        pagina += 1
    por_cpf = {}
    for x in lista:
        cpf = so_digitos(x.get("numeroRegistro"))
        if len(cpf) == 11:
            por_cpf.setdefault(cpf, []).append({
                "proc": x.get("numeroProcessoFormatado"), "acordao": x.get("numeroAcordaoFormatado"),
                "transito": data_iso(x.get("dataTransitoEmJulgado")), "ate": data_iso(x.get("dataFinalFinsEleitorais")),
                "mun": x.get("municipio"), "uf": x.get("uf"), "link": x.get("linkDeliberacoesProcesso")})
    print(f"  {len(lista)} registros, {len(por_cpf)} pessoas")
    return por_cpf, ano


# ---------------------------------------------------------------- saída
def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    saida = args[0] if args else "dados/empresas"
    amostra = "--amostra" in sys.argv

    eleitos = eleitos_tse()
    sancoes, dia_cgu = cgu()
    contas, ano_tcu = tcu()
    vinculos, empresas, mes_rf = receita(eleitos, amostra, "--sem-estabelecimentos" not in sys.argv)

    por_uf = {}
    for base, lst in vinculos.items():
        emp = empresas.get(base, {"n": "", "nat": "", "cap": 0})
        for sq, q, desde in lst:
            uf = eleitos[sq]["uf"]
            r = por_uf.setdefault(uf, {}).setdefault(sq, {})
            item = {"c": dv_cnpj(base + "0001"), **{k: v for k, v in emp.items() if v not in (None, "")}, "q": q}
            if desde:
                item["d"] = desde
            if sancoes.get(base):
                item["s"] = sancoes[base]
            r.setdefault("e", []).append(item)
    sem_cpf = {}
    for sq, e in eleitos.items():
        if not e["cpf"]:
            sem_cpf.setdefault(e["uf"], []).append(sq); continue
        if sancoes.get(e["cpf"]):
            por_uf.setdefault(e["uf"], {}).setdefault(sq, {})["s"] = sancoes[e["cpf"]]
        if contas.get(e["cpf"]):
            por_uf.setdefault(e["uf"], {}).setdefault(sq, {})["t"] = contas[e["cpf"]]

    if os.path.isdir(saida):
        shutil.rmtree(saida)
    os.makedirs(saida)
    ufs = sorted({e["uf"] for e in eleitos.values()})
    tot = {"eleitos": len(eleitos), "com_cpf": sum(1 for e in eleitos.values() if e["cpf"]), "com_empresa": 0, "empresas": len(empresas),
           "sancionados": 0, "tcu": 0}
    for uf in ufs:
        d = por_uf.get(uf, {})
        for r in d.values():
            r.get("e", []).sort(key=lambda x: (-len(x.get("s", [])), x.get("sit", "Ativa") != "Ativa", -(x.get("cap") or 0)))
        tot["com_empresa"] += sum(1 for r in d.values() if r.get("e"))
        tot["sancionados"] += sum(1 for r in d.values() if r.get("s"))
        tot["tcu"] += sum(1 for r in d.values() if r.get("t"))
        with open(os.path.join(saida, f"{uf}.json"), "w", encoding="utf-8") as f:
            json.dump({"p": d, "x": sorted(sem_cpf.get(uf, []))}, f, ensure_ascii=False, separators=(",", ":"))
    meta = {"gerado": date.today().isoformat(), "receita": mes_rf, "cgu": f"{dia_cgu[:4]}-{dia_cgu[4:6]}-{dia_cgu[6:]}",
            "tcu_eleicao": ano_tcu, "amostra": amostra, **tot}
    with open(os.path.join(saida, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    print("\nPronto:", json.dumps(meta, ensure_ascii=False))


if __name__ == "__main__":
    main()
