"""Gera arquivos leves com as emendas dos deputados estaduais (MG, ES e PE).

Os estados publicam planilhas grandes (dezenas de MB) que o navegador não consegue ler.
Este script baixa as planilhas, junta "quem indicou / pra onde / quanto / quem recebeu"
e grava um JSON pequeno por deputado em  dados/emendas/UF/<nome>.json  (+ index.json).
Só usa biblioteca padrão. Roda toda semana no GitHub Actions; não precisa de chave.

Uso:  python gerar_emendas_estaduais.py [pasta_de_saida]
"""
import csv, io, json, os, re, sys, time, unicodedata, urllib.request
from collections import defaultdict

ANO_MIN = 2023  # legislatura atual começou em 2023
UA = {"User-Agent": "Mozilla/5.0 (oqueestaofazendo-sync)"}
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dados", "emendas")

MG = "https://dados.mg.gov.br/dataset/715a1617-078b-4c07-8657-fe16894b62c2/resource/"
MG_IND = MG + "d85d9a92-dd8e-473d-bcb4-a4f3d13309b1/download/vw_sg_v2_ep_indic_recursos_tw.csv"
MG_PKG = "https://dados.mg.gov.br/api/3/action/package_show?id=portal_emendas_estaduais"
ES_PKG = "https://dados.es.gov.br/api/3/action/package_show?id=portal-da-transparencia-emendas-parlamentares-do-estado"
PE = "https://dados.pe.gov.br/dataset/7c721673-6f32-467b-853f-297ec1399705/resource/"
PE_TABS = {  # só estas tabelas trazem o nome do deputado
    "Transferência especial (PIX)": PE + "2ad1df94-50cb-4612-ba1b-51c7e11377a2/download/tabela_completa_pix.csv",
    "Execução direta pelo Estado": PE + "fbadd887-5110-406c-887a-2427c3cac8b1/download/tabela_completa_direta.csv",
    "Repasse a entidades (GTV)": PE + "8a102499-016e-4b02-8714-fcb2757cfe2f/download/tabela_completa_gtv.csv",
}
PORTAL = {
    "MG": "https://dados.mg.gov.br/dataset/portal_emendas_estaduais",
    "ES": "https://dados.es.gov.br/dataset/portal-da-transparencia-emendas-parlamentares-do-estado",
    "PE": "https://dados.pe.gov.br/dataset/emendasparlamentaresestaduais",
}


def baixa(url, tentativas=4):
    for t in range(tentativas):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=600) as r:
                return r.read()
        except Exception as e:
            if t == tentativas - 1:
                raise
            print(f"  tentando de novo ({e})", flush=True)
            time.sleep(5 * (t + 1))


def linhas_csv(url):
    t = baixa(url).decode("utf-8-sig", "replace")
    sep = ";" if t[:4000].count(";") > t[:4000].count(",") else ","
    return list(csv.DictReader(io.StringIO(t, newline=""), delimiter=sep))


def recursos(pkg):
    return json.loads(baixa(pkg))["result"]["resources"]


def norm(s):
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"^\s*(dep\.?|deputad[oa])\s+", "", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def slug(s):
    return norm(s).replace(" ", "-")[:60] or "sem-nome"


def num(v):
    v = (v or "").strip()
    if not v:
        return 0.0
    if "," in v:  # 1.234,56  ->  1234.56
        v = v.replace(".", "").replace(",", ".")
    try:
        return float(v)
    except ValueError:
        return 0.0


def inteiro(v):
    v = (v or "").strip()
    return v[:-2] if v.endswith(",0") or v.endswith(".0") else v


def doc_limpo(d):
    return re.sub(r"\D", "", d or "")


def credor(nome, doc):
    """Pessoa física nunca aparece com nome/CPF (LGPD)."""
    d, nome = doc_limpo(doc), re.sub(r"^\d+\s*-\s*", "", (nome or "").strip(" -\t"))  # tira código de unidade ("440715 - ...")
    if not re.search(r"[A-Za-zÀ-ú]", nome):
        return "", ""  # sem credor ainda (ex.: " - ")
    if len(d) == 14:
        return nome[:90], d
    if len(d) == 11 or "*" in (doc or ""):
        return "Pessoa física", ""
    return nome[:90], d


def r2(x):
    return round(x, 2)


# ---------------------------------------------------------------- MG
def minas():
    print("MG: indicações…", flush=True)
    ind = [r for r in linhas_csv(MG_IND) if (r.get("ano_exercicio") or "0") >= str(ANO_MIN)]
    print(f"  {len(ind)} indicações desde {ANO_MIN}", flush=True)
    # credores (quem recebeu) vêm das planilhas anuais de execução, ligadas pelo número SIAFI
    pag = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0, "", ""]))
    for r in recursos(MG_PKG):
        m = re.search(r"Execu\w+ (\d{4})", r["name"])
        if not m or int(m.group(1)) < ANO_MIN:
            continue
        print(f"  execução {m.group(1)}…", flush=True)
        for e in linhas_csv(r["url"]):
            s = inteiro(e.get("numero_siafi"))
            if not s:
                continue
            nome, d = credor(e.get("razao_social_credor"), e.get("cnpj_cpf_credor_formatado"))
            c = pag[s][d or nome]
            c[0] += num(e.get("valor_despesa_empenhada"))
            c[1] += num(e.get("valor_pago_financeiro")) + num(e.get("valor_pago_rpnp")) + num(e.get("valor_pago_rpp"))
            c[2], c[3] = nome, d
    usos = defaultdict(int)
    for r in ind:
        usos[inteiro(r.get("numero_siafi"))] += 1
    out = defaultdict(list)
    for r in ind:
        aut = (r.get("responsavel") or "").strip()
        if not aut or aut.upper().startswith("BLOCO"):
            continue
        s = inteiro(r.get("numero_siafi"))
        cred = []
        if s and s in pag:
            cred = sorted(({"n": v[2], "d": v[3], "e": r2(v[0]), "p": r2(v[1])} for v in pag[s].values() if v[0] or v[1]),
                          key=lambda c: -(c["p"] or c["e"]))[:25]
        nome_b, doc_b = credor(r.get("beneficiario_nome"), inteiro(r.get("beneficiario_cnpj")))
        out[aut].append({
            "a": int(r["ano_exercicio"]), "id": inteiro(r.get("numero_indicacao")),
            "c": (r.get("municipio") or "").title(), "ibge": inteiro(r.get("municipio_ibge"))[:7],
            "b": nome_b, "bd": doc_b, "bt": (r.get("beneficiario_tipo") or "").capitalize(),
            "o": (r.get("descricao_indicacao") or r.get("especificacao_descricao") or r.get("acao_nome") or "").strip()[:400],
            "ar": (r.get("funcao_descricao") or "").capitalize(), "t": (r.get("tipo_indicacao") or "").capitalize(),
            "st": (r.get("status_transparencia_descricao") or r.get("status_indicacao") or "").capitalize(),
            "v": r2(num(r.get("valor_indicacao"))), "e": r2(num(r.get("valor_empenhado"))),
            "l": r2(num(r.get("valor_liquidado"))), "p": r2(num(r.get("valor_pago"))),
            "cr": cred, "cc": usos[s] if cred else 0,
        })
    return out


# ---------------------------------------------------------------- ES
def espirito_santo():
    print("ES: emendas…", flush=True)
    grupos = defaultdict(dict)
    for r in recursos(ES_PKG):
        m = re.fullmatch(r"Emendas-Estaduais-(\d{4})\.csv", r["name"])
        if not m or int(m.group(1)) < ANO_MIN:
            continue
        print(f"  {r['name']}…", flush=True)
        for e in linhas_csv(r["url"]):
            aut = re.sub(r"^\s*Dep\.?\s*", "", e.get("NomeAutor") or "").strip()
            n = (e.get("NumeroEmenda") or "").strip()
            if not aut or not n:
                continue
            g = grupos[aut].setdefault(n, {
                "a": int(e.get("AnoEmenda") or m.group(1)), "id": n,
                "c": (e.get("Municipio") or "").strip(), "ibge": (e.get("CodigoMunicipio") or "").strip(),
                "b": "", "bd": "", "bt": "", "o": (e.get("ObjetoFinalidade") or "").strip()[:400],
                "ar": (e.get("Funcao") or "").capitalize(), "t": (e.get("TipoEmenda") or "").strip(),
                "st": "", "v": 0.0, "e": 0.0, "l": 0.0, "p": 0.0, "_cr": {}, "_ids": set()})
            g["v"] = max(g["v"], num(e.get("ValorPrevisto")), num(e.get("DotacaoAtualizada")))
            if e.get("Id") in g["_ids"]:
                continue
            g["_ids"].add(e.get("Id"))
            nome, d = credor(e.get("Favorecido"), e.get("CpfCnpjNis"))
            if nome:
                c = g["_cr"].setdefault(d or nome, {"n": nome, "d": d, "e": 0.0, "p": 0.0})
                c["e"] += num(e.get("ValorEmpenho"))
                c["p"] += num(e.get("ValorPago"))
            g["e"] += num(e.get("ValorEmpenho"))
            g["l"] += num(e.get("ValorLiquidado"))
            g["p"] += num(e.get("ValorPago"))
    out = {}
    for aut, em in grupos.items():
        lst = []
        for g in em.values():
            cr = sorted((dict(c, e=r2(c["e"]), p=r2(c["p"])) for c in g.pop("_cr").values()), key=lambda c: -(c["p"] or c["e"]))
            g.pop("_ids")
            if cr:
                g["b"], g["bd"] = cr[0]["n"], cr[0]["d"]
            g.update(v=r2(g["v"]), e=r2(g["e"]), l=r2(g["l"]), p=r2(g["p"]), cr=cr[:25], cc=1)
            lst.append(g)
        out[aut] = lst
    return out


# ---------------------------------------------------------------- PE
def pernambuco():
    print("PE: emendas (só o ano corrente traz o nome do deputado)…", flush=True)
    grupos = defaultdict(dict)
    for tipo, url in PE_TABS.items():
        for e in linhas_csv(url):
            ano = (e.get("ano") or "").strip()
            aut = (e.get("autor") or "").strip()
            if not re.fullmatch(r"\d{4}", ano) or not aut or int(ano) < ANO_MIN:
                continue
            n = (e.get("codigo_alepe") or e.get("numero_empenho") or "").strip()
            chave = f"{ano}-{n}-{(e.get('municipio') or '').strip()}"
            g = grupos[aut].setdefault(chave, {
                "a": int(ano), "id": n, "c": (e.get("municipio") or "").strip().title(), "ibge": "",
                "b": "" if "APLICA" in (e.get("beneficiario") or "").upper() else (e.get("beneficiario") or "").strip()[:90], "bd": "", "bt": (e.get("tematica") or "").capitalize(),
                "o": (e.get("objeto") or e.get("resumo_objeto") or "").strip()[:400],
                "ar": (e.get("resumo_objeto") or "").capitalize(), "t": tipo,
                "st": (e.get("status_documental_fisico") or "").capitalize(),
                "v": 0.0, "e": 0.0, "l": 0.0, "p": 0.0, "_cr": {}})
            g["v"] = max(g["v"], num(e.get("orcamento_atual")))
            cn = (e.get("nome_credor") or "").strip()
            m = re.match(r"(\d{11,14})\s*-\s*(.*)", cn)
            nome, d = credor(m.group(2) if m else cn, m.group(1) if m else "")
            ve, vp = num(e.get("valor_empenhado")), num(e.get("valor_pago")) + num(e.get("valor_rp_pago"))
            if nome:
                c = g["_cr"].setdefault(d or nome, {"n": nome, "d": d, "e": 0.0, "p": 0.0})
                c["e"] += ve
                c["p"] += vp
            g["e"] += ve
            g["l"] += num(e.get("valor_liquidado"))
            g["p"] += vp
    out = {}
    for aut, em in grupos.items():
        lst = []
        for g in em.values():
            cr = sorted((dict(c, e=r2(c["e"]), p=r2(c["p"])) for c in g.pop("_cr").values()), key=lambda c: -(c["p"] or c["e"]))
            g.update(v=r2(max(g["v"], g["e"])), e=r2(g["e"]), l=r2(g["l"]), p=r2(g["p"]), cr=cr[:25], cc=1)
            lst.append(g)
        out[aut] = lst
    return out


def grava(uf, dados):
    pasta = os.path.join(SAIDA, uf)
    os.makedirs(pasta, exist_ok=True)
    autores, feitos = {}, set()
    for aut, lst in sorted(dados.items()):
        lst.sort(key=lambda x: (-x["a"], -x["v"]))
        s = slug(aut)
        if s in feitos:  # dois nomes que viram o mesmo arquivo: junta
            with open(os.path.join(pasta, s + ".json"), encoding="utf-8") as f:
                lst = json.load(f)["emendas"] + lst
        feitos.add(s)
        with open(os.path.join(pasta, s + ".json"), "w", encoding="utf-8") as f:
            json.dump({"autor": aut, "uf": uf, "emendas": lst}, f, ensure_ascii=False, separators=(",", ":"))
        autores[norm(aut)] = {"nome": aut, "arq": s, "n": len(lst), "v": r2(sum(x["v"] for x in lst))}
    # apaga arquivos de autores que sumiram da fonte
    for f in os.listdir(pasta):
        if f.endswith(".json") and f != "index.json" and f[:-5] not in feitos:
            os.remove(os.path.join(pasta, f))
    anos = sorted({x["a"] for lst in dados.values() for x in lst})
    with open(os.path.join(pasta, "index.json"), "w", encoding="utf-8") as f:
        json.dump({"uf": uf, "fonte": PORTAL[uf], "anos": anos, "atualizado": time.strftime("%Y-%m-%d"),
                   "autores": autores}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{uf}: {len(autores)} autores, {sum(len(v) for v in dados.values())} emendas, anos {anos}", flush=True)


def main():
    erros = 0
    for uf, fn in (("MG", minas), ("ES", espirito_santo), ("PE", pernambuco)):
        try:
            grava(uf, fn())
        except Exception as e:  # um estado fora do ar não derruba os outros
            erros += 1
            print(f"{uf}: FALHOU — {e}", flush=True)
    if erros == 3:
        sys.exit(1)


if __name__ == "__main__":
    main()
