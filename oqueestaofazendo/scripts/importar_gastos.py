"""
Ranking de gastos da cota parlamentar (deputados federais e senadores).

  - Câmara: arquivo anual oficial da CEAP (https://www.camara.leg.br/cotas/Ano-AAAA.csv.zip)
  - Senado: despesas da CEAPS já importadas em public.despesas_senado

Soma tudo por político e por ano e grava em public.gastos_ranking
(total, por tipo de despesa, por mês, maiores fornecedores e a maior nota).
Não grava CPF nem CNPJ.

  python scripts/importar_gastos.py            # ano atual e anterior
  python scripts/importar_gastos.py --dry-run  # só mostra os números
"""
import csv, datetime as dt, io, sys, urllib.request, zipfile
from collections import defaultdict
from oqef_comum import chave, http_json, sb_select, sb_upsert, UA

CAMARA_ZIP = "https://www.camara.leg.br/cotas/Ano-{ano}.csv.zip"
SENADO = "https://legis.senado.leg.br/dadosabertos"
MESES = 12


def num(v):
    v = (v or "").strip()
    if not v:
        return 0.0
    if "," in v:
        v = v.replace(".", "").replace(",", ".")
    try:
        return float(v)
    except ValueError:
        return 0.0


PEQUENAS = {"da", "de", "do", "das", "dos", "e"}


def nome_proprio(s):
    return " ".join(w if w in PEQUENAS and i else w.capitalize() for i, w in enumerate((s or "").strip().lower().split()))


def titulo_tipo(t):
    t = (t or "Outros").strip().rstrip(".")
    return t[:1].upper() + t[1:].lower()


def nova():
    return {"total": 0.0, "qtd": 0, "tipo": defaultdict(float), "mes": [0.0] * MESES, "forn": defaultdict(float), "maior": None}


def soma(g, valor, tipo, fornecedor, mes, data, url):
    g["total"] += valor
    g["qtd"] += 1
    g["tipo"][titulo_tipo(tipo)] += valor
    if 1 <= mes <= 12:
        g["mes"][mes - 1] += valor
    if fornecedor:
        g["forn"][fornecedor.strip()[:120]] += valor
    if valor > 0 and (not g["maior"] or valor > g["maior"]["valor"]):
        g["maior"] = {"valor": round(valor, 2), "fornecedor": (fornecedor or "").strip()[:120], "tipo": titulo_tipo(tipo), "data": data, "url": url}


def linha(casa, ident, ano, info, g):
    return {
        "casa": casa, "id": str(ident), "ano": ano, "nome": info["nome"], "partido": info.get("partido"), "uf": info.get("uf"),
        "foto": info.get("foto"), "total": round(g["total"], 2), "qtd": g["qtd"],
        "por_tipo": [{"tipo": k, "valor": round(v, 2)} for k, v in sorted(g["tipo"].items(), key=lambda x: -x[1])],
        "por_mes": [round(v, 2) for v in g["mes"]],
        "fornecedores": [{"nome": k, "valor": round(v, 2)} for k, v in sorted(g["forn"].items(), key=lambda x: -x[1])[:5]],
        "maior": g["maior"], "updated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
    }


def camara(ano):
    req = urllib.request.Request(CAMARA_ZIP.format(ano=ano), headers={"User-Agent": UA})
    try:
        dados = urllib.request.urlopen(req, timeout=300).read()
    except Exception as e:
        print(f"  Câmara {ano}: não consegui baixar ({e})")
        return []
    z = zipfile.ZipFile(io.BytesIO(dados))
    grupos, info = defaultdict(nova), {}
    with z.open(z.namelist()[0]) as f:
        for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";"):
            ident = (r.get("ideCadastro") or "").strip()
            if not ident:          # lideranças de partido, não são deputados
                continue
            info[ident] = {"nome": nome_proprio(r.get("txNomeParlamentar")), "partido": r.get("sgPartido") or None,
                           "uf": r.get("sgUF") or None, "foto": f"https://www.camara.leg.br/internet/deputado/bandep/{ident}.jpg"}
            data = (r.get("datEmissao") or "")[:10] or None
            soma(grupos[ident], num(r.get("vlrLiquido")), r.get("txtDescricao"), r.get("txtFornecedor"),
                 int(num(r.get("numMes"))), data, r.get("urlDocumento") or None)
    linhas = [linha("camara", i, ano, info[i], g) for i, g in grupos.items()]
    print(f"  Câmara {ano}: {len(linhas)} deputados, {sum(g['qtd'] for g in grupos.values())} notas")
    return linhas


def senadores_info():
    info = {}
    d = http_json(f"{SENADO}/senador/lista/atual.json") or {}
    for p in (d.get("ListaParlamentarEmExercicio") or {}).get("Parlamentares", {}).get("Parlamentar", []):
        i = p["IdentificacaoParlamentar"]
        info[str(i["CodigoParlamentar"])] = {"nome": i["NomeParlamentar"], "partido": i.get("SiglaPartidoParlamentar"),
                                             "uf": i.get("UfParlamentar"), "foto": (i.get("UrlFotoParlamentar") or "").replace("http://", "https://")}
    return info


def senador_avulso(cod):
    try:
        d = http_json(f"{SENADO}/senador/{cod}.json") or {}
        p = d["DetalheParlamentar"]["Parlamentar"]
        i = p["IdentificacaoParlamentar"]
        return {"nome": i["NomeParlamentar"], "partido": i.get("SiglaPartidoParlamentar"), "uf": i.get("UfParlamentar"),
                "foto": (i.get("UrlFotoParlamentar") or "").replace("http://", "https://")}
    except Exception:
        return {"nome": f"Senador(a) {cod}"}


def senado(key, ano, info):
    grupos, inicio = defaultdict(nova), 0
    while True:
        lote = sb_select(key, f"despesas_senado?select=cod_senador,mes,tipo,fornecedor,data,valor&ano=eq.{ano}&order=id&offset={inicio}&limit=1000") or []
        for r in lote:
            soma(grupos[r["cod_senador"]], float(r["valor"] or 0), r.get("tipo"), r.get("fornecedor"), int(r.get("mes") or 0), r.get("data"), None)
        if len(lote) < 1000:
            break
        inicio += 1000
    linhas = []
    for cod, g in grupos.items():
        if cod not in info:
            info[cod] = senador_avulso(cod)
        linhas.append(linha("senado", cod, ano, info[cod], g))
    print(f"  Senado {ano}: {len(linhas)} senadores, {sum(g['qtd'] for g in grupos.values())} notas")
    return linhas


if __name__ == "__main__":
    seco = "--dry-run" in sys.argv
    key = chave(not seco)
    hoje = dt.date.today()
    anos = [hoje.year - 1, hoje.year]
    info_sen = senadores_info()
    for ano in anos:
        linhas = camara(ano) + (senado(key, ano, info_sen) if key else [])
        if seco:
            for l in sorted(linhas, key=lambda x: -x["total"])[:5]:
                print(f'    {l["casa"]} {l["nome"]} ({l["partido"]}-{l["uf"]}): R$ {l["total"]:,.2f}')
            continue
        sb_upsert(key, "gastos_ranking", linhas, "casa,id,ano")
    print("Pronto!")
