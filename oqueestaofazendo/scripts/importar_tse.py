"""
Importa os ELEITOS dos dados abertos do TSE para a tabela public.eleitos do Supabase.

  - 2024: prefeitos, vice-prefeitos e vereadores
  - 2022: governadores, vices, senadores, deputados federais, estaduais e distritais
  - 2018: senadores (mandato até jan/2027)
  - 2026: eleitos que tomam posse em 2027 (governadores, senadores, deputados)
  + patrimônio declarado em cada eleição (2018 a 2026), ligado pela mesma pessoa
  + motivos de cassação/indeferimento registrados pelo TSE para cada candidato

Uso (PowerShell):
  $env:SUPABASE_URL = "https://efscsanwihzgahfhvapw.supabase.co"
  $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role key: Settings > API>"   # NUNCA salve a chave aqui
  python scripts/importar_tse.py

  python scripts/importar_tse.py --dry-run     # só baixa, cruza e mostra os números

Não importa CPF, título de eleitor, e-mail ou outros dados pessoais.
Só a biblioteca padrão do Python é necessária.
"""
import csv, io, json, os, sys, time, unicodedata, urllib.request, urllib.error, zipfile, tempfile

CDN = "https://cdn.tse.jus.br/estatistica/sead/odsele"
IBGE = "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"
CACHE = os.path.join(tempfile.gettempdir(), "oqef_tse")

CARGOS = {
    2024: {"PREFEITO", "VICE-PREFEITO", "VEREADOR"},
    2022: {"GOVERNADOR", "VICE-GOVERNADOR", "SENADOR", "DEPUTADO FEDERAL", "DEPUTADO ESTADUAL", "DEPUTADO DISTRITAL"},
    2018: {"SENADOR"},
    2026: {"GOVERNADOR", "VICE-GOVERNADOR", "SENADOR", "DEPUTADO FEDERAL", "DEPUTADO ESTADUAL", "DEPUTADO DISTRITAL"},
}
ANOS_PATRIMONIO = [2018, 2020, 2022, 2024, 2026]
MUNICIPAIS = {"PREFEITO", "VICE-PREFEITO", "VEREADOR"}
PEQUENAS = {"da", "de", "do", "das", "dos", "e"}


def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower().replace("'", "").replace("-", " ").strip()


def titulo(s):
    return " ".join(w if w in PEQUENAS and i else w.capitalize() for i, w in enumerate((s or "").lower().split()))


def baixar(nome):
    os.makedirs(CACHE, exist_ok=True)
    destino = os.path.join(CACHE, os.path.basename(nome))
    if not os.path.exists(destino):
        print(f"  baixando {nome} ...", flush=True)
        urllib.request.urlretrieve(f"{CDN}/{nome}", destino)
    return destino


def ler_csv(zip_path, sufixo):
    z = zipfile.ZipFile(zip_path)
    nome = next((n for n in z.namelist() if n.endswith(sufixo)), None)
    if not nome:
        return
    with z.open(nome) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding="latin1"), delimiter=";")


def municipios_ibge():
    with urllib.request.urlopen(IBGE) as r:
        dados = json.load(r)
    mapa = {}
    for m in dados:
        uf = (m.get("microrregiao") or {}).get("mesorregiao", {}).get("UF", {}).get("sigla") \
             or (m.get("regiao-imediata") or {}).get("regiao-intermediaria", {}).get("UF", {}).get("sigla")
        if uf:
            mapa[(uf, norm(m["nome"]))] = (m["id"], m["nome"])
    return mapa


# grafias que diferem entre TSE e IBGE (o resto bate pelo nome normalizado)
APELIDOS = {
    ("BA", "camaca"): "camacan", ("MG", "barao de monte alto"): "barao do monte alto",
    ("MT", "santo antonio do leverger"): "santo antonio de leverger", ("PA", "santa isabel do para"): "santa izabel do para",
    ("RN", "boa saude"): "januario cicco", ("RO", "alvorada do oeste"): "alvorada doeste",
    ("RO", "espigao do oeste"): "espigao doeste", ("RR", "sao luiz"): "sao luiz do anaua",
    ("RS", "santana do livramento"): "santana do livramento", ("SE", "amparo de sao francisco"): "amparo do sao francisco",
    ("MG", "dona eusebia"): "dona euzebia", ("MG", "sao thome das letras"): "sao tome das letras",
    ("PA", "eldorado dos carajas"): "eldorado do carajas", ("SP", "sao luis do paraitinga"): "sao luiz do paraitinga",
}


def pessoa(x):
    # o TSE mascarou o CPF em 2024, então a mesma pessoa é reconhecida por nome completo + data de nascimento
    nasc = (x.get("DT_NASCIMENTO") or "").strip()
    return f"{norm(x.get('NM_CANDIDATO'))}|{nasc}" if len(nasc) >= 8 else ""


def valor(v):
    try:
        return float((v or "0").replace(".", "").replace(",", "."))
    except ValueError:
        return 0.0


def patrimonio(registros, cpf_de):
    """Soma os bens declarados por candidatura e monta o histórico da mesma pessoa entre eleições."""
    print("Patrimônio declarado:")
    alvo = {c for c in cpf_de.values() if c}
    historico = {}  # cpf -> [{ano, cargo, valor}]
    for ano in ANOS_PATRIMONIO:
        try:
            zc = baixar(f"consulta_cand/consulta_cand_{ano}.zip")
            zb = baixar(f"bem_candidato/bem_candidato_{ano}.zip")
        except urllib.error.HTTPError:
            print(f"  {ano}: sem arquivos"); continue
        sq_info = {}
        for x in ler_csv(zc, f"_{ano}_BRASIL.csv"):
            cpf = pessoa(x)
            if cpf in alvo:
                sq_info[x["SQ_CANDIDATO"].strip()] = (cpf, titulo(x["DS_CARGO"]))
        soma = {}
        for b in ler_csv(zb, f"_{ano}_BRASIL.csv"):
            sq = b["SQ_CANDIDATO"].strip()
            if sq in sq_info:
                soma[sq] = soma.get(sq, 0.0) + valor(b.get("VR_BEM_CANDIDATO"))
        for sq, (cpf, cargo) in sq_info.items():
            lst = historico.setdefault(cpf, [])
            if not any(h["ano"] == ano for h in lst):  # 2º turno repete a pessoa
                lst.append({"ano": ano, "cargo": cargo, "valor": round(soma.get(sq, 0.0), 2)})
        print(f"  {ano}: {len(soma)} candidaturas com bens ligadas a eleitos")
    for sq, r in registros.items():
        hist = sorted(historico.get(cpf_de.get(sq), []), key=lambda h: h["ano"])
        r["patrimonio_hist"] = hist
        atual = next((h["valor"] for h in hist if h["ano"] == r["ano"]), None)
        r["patrimonio"] = atual


def main():
    dry = "--dry-run" in sys.argv
    url = os.environ.get("SUPABASE_URL", "https://efscsanwihzgahfhvapw.supabase.co").rstrip("/")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not dry and not key:
        sys.exit("Defina SUPABASE_SERVICE_ROLE_KEY (ou use --dry-run).")

    print("Carregando municípios do IBGE ...")
    ibge = municipios_ibge()
    sem_match = set()

    registros = {}
    cpf_de = {}  # SQ_CANDIDATO -> chave pessoa (nome completo + nascimento), só em memória; NUNCA é gravada
    for ano, cargos in CARGOS.items():
        print(f"Eleição {ano}:")
        try:
            zp = baixar(f"consulta_cand/consulta_cand_{ano}.zip")
        except urllib.error.HTTPError as e:
            print(f"  não disponível ({e.code}), pulando"); continue
        for x in ler_csv(zp, f"_{ano}_BRASIL.csv"):
            cargo = x["DS_CARGO"].upper()
            sit = x["DS_SIT_TOT_TURNO"].upper()
            if cargo not in cargos or not sit.startswith("ELEITO"):
                continue
            sq = x["SQ_CANDIDATO"].strip()
            uf = x["SG_UF"].strip()
            cpf_de[sq] = pessoa(x)
            mun_id = mun_nome = None
            if cargo in MUNICIPAIS:
                k = (uf, norm(x["NM_UE"]))
                k = (uf, norm(APELIDOS.get(k, k[1])))
                hit = ibge.get(k)
                if hit:
                    mun_id, mun_nome = hit
                else:
                    mun_nome = titulo(x["NM_UE"]); sem_match.add((uf, x["NM_UE"]))
            nome = titulo(x["NM_URNA_CANDIDATO"])
            registros[sq] = {
                "id": sq, "ano": ano, "uf": uf, "municipio_ibge": mun_id, "municipio_nome": mun_nome, "municipio_norm": norm(mun_nome) if mun_nome else None,
                "cargo": cargo, "nome": nome, "nome_completo": titulo(x["NM_CANDIDATO"]), "nome_norm": norm(nome),
                "partido": x["SG_PARTIDO"].strip(), "numero": x["NR_CANDIDATO"].strip(), "situacao": sit,
                "genero": titulo(x.get("DS_GENERO", "")), "ocupacao": titulo(x.get("DS_OCUPACAO", "")),
                "grau_instrucao": titulo(x.get("DS_GRAU_INSTRUCAO", "")), "motivos": [],
            }
        try:
            zm = baixar(f"motivo_cassacao/motivo_cassacao_{ano}.zip")
            n = 0
            for m in ler_csv(zm, f"_{ano}_BRASIL.csv"):
                r = registros.get(m["SQ_CANDIDATO"].strip())
                if r:
                    item = {"tipo": m.get("DS_TP_MOTIVO", "").strip(), "motivo": m.get("DS_MOTIVO", "").strip(),
                            "processo": m.get("NR_PROCESSO", "").strip()}
                    if item not in r["motivos"]:
                        r["motivos"].append(item); n += 1
            print(f"  {n} motivos de cassação/indeferimento ligados a eleitos")
        except urllib.error.HTTPError:
            print("  sem arquivo de motivos")

    patrimonio(registros, cpf_de)
    linhas = list(registros.values())
    por_cargo = {}
    for r in linhas:
        por_cargo[(r["ano"], r["cargo"])] = por_cargo.get((r["ano"], r["cargo"]), 0) + 1
    print("\nTotal:", len(linhas))
    for k in sorted(por_cargo):
        print(f"  {k[0]} {k[1]}: {por_cargo[k]}")
    print("Municípios sem correspondência no IBGE:", len(sem_match), sorted(sem_match)[:30])
    if dry:
        return

    print("\nEnviando para o Supabase ...")
    endpoint = f"{url}/rest/v1/eleitos?on_conflict=id"
    headers = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json",
               "Prefer": "resolution=merge-duplicates,return=minimal"}
    lote = 1000
    for i in range(0, len(linhas), lote):
        corpo = json.dumps(linhas[i:i + lote]).encode()
        for tentativa in range(4):
            try:
                req = urllib.request.Request(endpoint, data=corpo, headers=headers, method="POST")
                urllib.request.urlopen(req).read()
                break
            except urllib.error.HTTPError as e:
                msg = e.read().decode()[:300]
                if tentativa == 3:
                    sys.exit(f"Erro {e.code}: {msg}")
                time.sleep(2 * (tentativa + 1))
        print(f"  {min(i + lote, len(linhas))}/{len(linhas)}", flush=True)
    print("Pronto!")


if __name__ == "__main__":
    main()
