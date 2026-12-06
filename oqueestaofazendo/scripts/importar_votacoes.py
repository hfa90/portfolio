"""
Importa as votações NOMINAIS do Plenário da Câmara e do Senado para as tabelas
public.votacoes e public.votos. Incremental: começa 10 dias antes da última votação
já importada (ou em fev/2023, início da legislatura, na primeira vez).

  $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role>"
  python scripts/importar_votacoes.py               # incremental
  python scripts/importar_votacoes.py --desde 2025-01-01
  python scripts/importar_votacoes.py --meses 2025-10,2026-09   # refaz só esses meses
"""
import datetime as dt, sys
from oqef_comum import chave, http_json, sb_select, sb_upsert

CAMARA = "https://dadosabertos.camara.leg.br/api/v2"
SENADO = "https://legis.senado.leg.br/dadosabertos"
INICIO_LEG = dt.date(2023, 2, 1)
VALIDOS = {"sim", "não", "nao", "abstenção", "abstencao", "obstrução", "obstrucao"}


def meses(ini, fim):
    a = dt.date(ini.year, ini.month, 1)
    while a <= fim:
        prox = dt.date(a.year + (a.month == 12), a.month % 12 + 1, 1)
        yield max(a, ini), min(prox - dt.timedelta(days=1), fim)
        a = prox


def periodos(key, casa, hoje):
    """Meses a importar: os pedidos em --meses AAAA-MM,AAAA-MM ou, senão, do início incremental até hoje."""
    arg = sys.argv[sys.argv.index("--meses") + 1] if "--meses" in sys.argv else ""
    if arg.strip():
        for m in arg.split(","):
            a = dt.date.fromisoformat(m.strip() + "-01")
            yield from meses(a, min(dt.date(a.year + (a.month == 12), a.month % 12 + 1, 1) - dt.timedelta(days=1), hoje))
        return
    ini = inicio(key, casa)
    print(f"{casa.capitalize()}: desde {ini}")
    yield from meses(ini, hoje)


def lado(v):
    v = (v or "").strip().lower()
    if v.startswith("sim"):
        return "sim"
    if v.startswith("n") or v.startswith("obstru"):
        return "nao"
    return None


def inicio(key, casa):
    if "--desde" in sys.argv:
        return dt.date.fromisoformat(sys.argv[sys.argv.index("--desde") + 1])
    r = sb_select(key, f"votacoes?select=data&casa=eq.{casa}&order=data.desc&limit=1")
    return (dt.date.fromisoformat(r[0]["data"]) - dt.timedelta(days=10)) if r else INICIO_LEG


def camara(key, hoje):
    for a, b in periodos(key, "camara", hoje):
        url = f"{CAMARA}/votacoes?idOrgao=180&dataInicio={a}&dataFim={b}&itens=200&ordem=ASC&ordenarPor=dataHoraRegistro"
        lista = []
        try:
            while url:
                d = http_json(url)
                lista += d.get("dados", [])
                url = next((l["href"] for l in d.get("links", []) if l["rel"] == "next"), None)
        except RuntimeError as e:
            print(f"  {a:%m/%Y}: falha ao listar ({str(e)[:60]}), seguindo"); continue
        vots, votos = [], []
        for v in lista:
            vid = v["id"]
            try:
                vv = (http_json(f"{CAMARA}/votacoes/{vid}/votos") or {}).get("dados", [])
                if not vv:
                    continue  # votação simbólica: sem voto nominal
                ori = (http_json(f"{CAMARA}/votacoes/{vid}/orientacoes") or {}).get("dados", [])
                det = (http_json(f"{CAMARA}/votacoes/{vid}") or {}).get("dados", {})
            except RuntimeError as e:  # a API às vezes lista votações que não existem mais: pula só essa
                print(f"    pulando {vid}: {str(e)[:60]}")
                continue
            gov = next((o.get("orientacaoVoto") for o in ori if (o.get("siglaPartidoBloco") or "").lower() == "governo"), None)
            props = det.get("proposicoesAfetadas") or []
            p = props[0] if props else None
            sim = sum(1 for x in vv if lado(x.get("tipoVoto")) == "sim")
            nao = sum(1 for x in vv if lado(x.get("tipoVoto")) == "nao")
            maioria = "sim" if sim > nao else "nao"
            gl = lado(gov) if gov and gov.lower() not in ("liberado", "") else None
            vots.append({
                "id": f"camara:{vid}", "casa": "camara", "data": v["data"], "descricao": (v.get("descricao") or "")[:1000],
                "proposicao_id": str(p["id"]) if p else vid.split("-")[0],
                "proposicao_sigla": f"{p['siglaTipo']} {p['numero']}/{p['ano']}" if p else v.get("proposicaoObjeto"),
                "ementa": (p.get("ementa") if p else None), "aprovada": bool(v.get("aprovacao")) if v.get("aprovacao") is not None else None,
                "resultado": "Aprovada" if v.get("aprovacao") == 1 else "Rejeitada" if v.get("aprovacao") == 0 else None,
                "orient_governo": gov or None, "sim": sim, "nao": nao, "outros": len(vv) - sim - nao,
            })
            for x in vv:
                dep = x.get("deputado_") or {}
                l = lado(x.get("tipoVoto")); valido = (x.get("tipoVoto") or "").strip().lower() in VALIDOS
                votos.append({
                    "votacao_id": f"camara:{vid}", "casa": "camara", "parlamentar_id": str(dep.get("id")),
                    "nome": dep.get("nome"), "partido": dep.get("siglaPartido"), "uf": dep.get("siglaUf"),
                    "voto": (x.get("tipoVoto") or "").strip() or "—", "data": v["data"],  # a API às vezes manda o voto vazio
                    "com_governo": (l == gl) if (gl and valido) else None,
                    "com_maioria": (l == maioria) if valido else None,
                })
        print(f"  {a:%m/%Y}: {len(lista)} votações, {len(vots)} nominais", flush=True)
        try:
            sb_upsert(key, "votacoes", vots, "id", log=False)
            sb_upsert(key, "votos", votos, "votacao_id,parlamentar_id", lote=500, log=False)
        except Exception as e:  # um mês com problema não pode impedir os seguintes
            print(f"  ERRO ao salvar {a:%m/%Y}: {str(e)[:400]}", flush=True)


def senado(key, hoje):
    for a, b in periodos(key, "senado", hoje):
        try:
            lista = http_json(f"{SENADO}/votacao?dataInicio={a}&dataFim={b}") or []
        except RuntimeError as e:
            print(f"  {a:%m/%Y}: falha ao listar ({str(e)[:60]}), seguindo"); continue
        vots, votos = [], []
        for v in lista:
            vv = v.get("votos") or []
            if v.get("votacaoSecreta") == "S" or not vv:
                continue
            vid = f"senado:{v['codigoSessaoVotacao']}"
            sim = sum(1 for x in vv if lado(x.get("siglaVotoParlamentar")) == "sim")
            nao = sum(1 for x in vv if lado(x.get("siglaVotoParlamentar")) == "nao")
            maioria = "sim" if sim > nao else "nao"
            res = v.get("resultadoVotacao")
            vots.append({
                "id": vid, "casa": "senado", "data": v["dataSessao"], "descricao": (v.get("descricaoVotacao") or "")[:1000],
                "proposicao_id": str(v["idProcesso"]) if v.get("idProcesso") else None, "proposicao_sigla": v.get("identificacao"),
                "ementa": v.get("ementa"), "aprovada": True if res == "A" else False if res == "R" else None,
                "resultado": "Aprovada" if res == "A" else "Rejeitada" if res == "R" else res,
                "orient_governo": None, "sim": sim, "nao": nao, "outros": len(vv) - sim - nao,
            })
            for x in vv:
                voto = (x.get("siglaVotoParlamentar") or "").strip()
                l = lado(voto); valido = voto.lower() in VALIDOS
                votos.append({
                    "votacao_id": vid, "casa": "senado", "parlamentar_id": str(x["codigoParlamentar"]),
                    "nome": x.get("nomeParlamentar"), "partido": x.get("siglaPartidoParlamentar"), "uf": x.get("siglaUFParlamentar"),
                    "voto": voto or "—", "data": v["dataSessao"], "com_governo": None,
                    "com_maioria": (l == maioria) if valido else None,
                })
        print(f"  {a:%m/%Y}: {len(lista)} votações, {len(vots)} nominais abertas", flush=True)
        try:
            sb_upsert(key, "votacoes", vots, "id", log=False)
            sb_upsert(key, "votos", votos, "votacao_id,parlamentar_id", lote=500, log=False)
        except Exception as e:
            print(f"  ERRO ao salvar {a:%m/%Y}: {str(e)[:400]}", flush=True)


if __name__ == "__main__":
    key = chave()
    hoje = dt.date.today()
    for casa in (camara, senado):  # um erro na Câmara não pode impedir o Senado
        try:
            casa(key, hoje)
        except Exception as e:
            print(f"ERRO em {casa.__name__}: {type(e).__name__}: {e}")
    print("Pronto!")
