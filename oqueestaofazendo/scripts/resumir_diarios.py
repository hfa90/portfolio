"""
"O que a prefeitura publicou": resume o diário oficial de uma cidade em
linguagem simples, a partir do projeto Querido Diário (Open Knowledge Brasil).

O site pede (fila resumo_pedidos, chave d:<código IBGE>) quando alguém abre a
página do diário de uma cidade sem resumo recente. Este script:
  1. busca as edições mais recentes da cidade no Querido Diário;
  2. separa os trechos que importam (compras, contratos, nomeações, leis, obras);
  3. pede ao Claude até 8 destaques em português simples;
  4. grava em public.diarios.
Sem a chave da Anthropic, grava só a lista de edições (o site mostra os links).

  python scripts/resumir_diarios.py               # processa a fila
  python scripts/resumir_diarios.py --teste 3304557  # resume e só mostra (não grava)
"""
import datetime as dt, json, os, re, sys, urllib.parse, urllib.request
from oqef_comum import chave, http_json, sb_headers, sb_select, sb_upsert, URL, UA

QD = "https://queridodiario.ok.org.br/api"
MODELO = "claude-opus-5-5"
POR_RODADA = int(os.environ.get("DIARIO_POR_RODADA", "5"))
LIMITE_DIA = int(os.environ.get("DIARIO_LIMITE_DIA", "40"))
MAX_EDICOES = 3
MAX_CHARS = 45000

PALAVRAS = re.compile(r"licita|preg[aã]o|contrat|dispensa|inexigib|aquisi|extrato|homolog|adjudic|R\$|nomea|nomear|exoner|"
                      r"decreto|lei n|lei complementar|sanciono|obra|paviment|reforma|constru|sa[uú]de|escola|educa|"
                      r"transporte|tarifa|imposto|IPTU|taxa|concurso|sele[cç][aã]o|calamidade|emerg[eê]ncia", re.I)

CATEGORIAS = ["Compras e contratos", "Obras", "Nomeações e cargos", "Leis e decretos", "Saúde", "Educação",
              "Dinheiro e impostos", "Concursos", "Outros"]

SISTEMA = """Você escreve para o site cidadão "O que estão Fazendo?". Sua tarefa: ler trechos do diário oficial de uma prefeitura
e contar para o morador, em português do Brasil bem simples e sem formalidade, o que a prefeitura decidiu, comprou, contratou ou mudou.

Regras:
- Use SÓ o que está nos trechos. Não invente valores, datas, empresas ou efeitos. Se um trecho estiver confuso, deixe de fora.
- Seja neutro: não elogie nem critique a prefeitura ou políticos.
- Não cite nomes de pessoas comuns (servidores, pessoas físicas contratadas, moradores). Pode citar cargos ("novo secretário de Saúde"), órgãos e empresas.
- Para nomeações e exonerações, resuma em conjunto ("a prefeitura nomeou 12 pessoas para cargos de confiança").
- Prefira o que mais mexe com a vida do morador e com o dinheiro público (contratos grandes, obras, leis novas, taxas, saúde, escola).
- Se aparecer valor em dinheiro, coloque no texto (ex.: "R$ 2,3 milhões").
- "fonte" é o número da edição de onde saiu o destaque."""

ESQUEMA = {
    "type": "object",
    "properties": {
        "resumo": {"type": "string", "description": "uma ou duas frases dizendo o que mais chamou atenção no período"},
        "itens": {"type": "array", "description": "de 3 a 8 destaques, o mais importante primeiro", "items": {
            "type": "object",
            "properties": {
                "emoji": {"type": "string"},
                "categoria": {"type": "string", "enum": CATEGORIAS},
                "titulo": {"type": "string", "description": "até 90 letras"},
                "explica": {"type": "string", "description": "1 ou 2 frases simples: o que é e por que importa"},
                "fonte": {"type": "integer"},
            },
            "required": ["emoji", "categoria", "titulo", "explica", "fonte"], "additionalProperties": False}},
    },
    "required": ["resumo", "itens"],
    "additionalProperties": False,
}


def qd(caminho, **q):
    return http_json(f"{QD}/{caminho}?{urllib.parse.urlencode(q)}", timeout=90)


def baixar_txt(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read(3_000_000).decode("utf-8", "replace")


def trechos(txt, limite):
    """Pega os blocos com palavras importantes, sem índice/sumário, na ordem do diário."""
    blocos = [re.sub(r"[ \t]+", " ", b).strip() for b in re.split(r"\n\s*\n", txt)]
    bons = []
    for i, b in enumerate(blocos):
        if len(b) < 120 or b.count("....") > 2:
            continue
        letras = sum(c.isalpha() for c in b)
        if letras < len(b) * 0.6 or b.count(" - ") > 6:      # tabelas, listas de processos
            continue
        pts = len(PALAVRAS.findall(b)) + 2 * len(re.findall(r"R\$ ?[\d.]+,\d\d", b))
        if pts:
            bons.append((pts / (1 + len(b) / 800), i, b[:1500]))
    escolhidos, total = [], 0
    for pts, i, b in sorted(bons, key=lambda x: -x[0]):
        if total + len(b) > limite:
            continue
        escolhidos.append((i, b)); total += len(b)
    return "\n\n".join(b for _, b in sorted(escolhidos))


def edicoes(ibge):
    """Devolve (municipio, uf, lista de edições recentes) ou None se a cidade não está no Querido Diário."""
    d = qd("gazettes", territory_ids=ibge, size=10, sort_by="descending_date") or {}
    gs = d.get("gazettes") or []
    if not gs:
        return None
    ultima = dt.date.fromisoformat(gs[0]["date"])
    recentes = [g for g in gs if dt.date.fromisoformat(g["date"]) >= ultima - dt.timedelta(days=14)]
    return gs[0].get("territory_name"), gs[0].get("state_code"), recentes


def resumir(cliente, municipio, uf, eds):
    partes, por_ed = [], MAX_CHARS // max(1, min(len(eds), MAX_EDICOES))
    for n, e in enumerate(eds[:MAX_EDICOES]):
        try:
            t = trechos(baixar_txt(e["txt_url"]), por_ed) if e.get("txt_url") else ""
        except Exception as ex:
            print(f"    edição {e['date']}: não baixou o texto ({ex})"); t = ""
        if t:
            partes.append(f"=== EDIÇÃO {n} — {e['date']}{' (extra)' if e.get('is_extra_edition') else ''} ===\n{t}")
    if not partes:
        return None
    resp = cliente.beta.messages.create(
        model=MODELO, max_tokens=5000, betas=["server-side-fallback-2026-07-01"], fallbacks="default",
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": ESQUEMA}},
        system=SISTEMA,
        messages=[{"role": "user", "content": f"Cidade: {municipio} ({uf}).\n\n" + "\n\n".join(partes) + "\n\nO que a prefeitura publicou de importante?"}])
    if resp.stop_reason in ("refusal", "max_tokens"):
        raise RuntimeError(f"resposta não usável ({resp.stop_reason})")
    r = json.loads(next(b.text for b in resp.content if b.type == "text"))
    itens = []
    for it in r["itens"][:8]:
        e = eds[it["fonte"]] if 0 <= it["fonte"] < min(len(eds), MAX_EDICOES) else eds[0]
        itens.append({"emoji": it["emoji"][:4], "categoria": it["categoria"], "titulo": it["titulo"][:140],
                      "explica": it["explica"][:500], "data": e["date"], "url": e.get("url")})
    return r["resumo"][:600], itens, resp.model


def processar(cliente, ibge):
    info = edicoes(ibge)
    if not info:
        return {"ibge": int(ibge), "coberto": False, "edicoes": [], "itens": [], "resumo": None, "periodo": None, "ultima": None}
    municipio, uf, eds = info
    linha = {"ibge": int(ibge), "municipio": municipio, "uf": uf, "coberto": True, "ultima": eds[0]["date"],
             "edicoes": [{"data": e["date"], "url": e.get("url"), "extra": bool(e.get("is_extra_edition"))} for e in eds],
             "periodo": f'{eds[-1]["date"]} a {eds[0]["date"]}', "itens": [], "resumo": None, "modelo": None}
    if cliente:
        r = resumir(cliente, municipio, uf, eds)
        if r:
            linha["resumo"], linha["itens"], linha["modelo"] = r
    return linha


def apagar_pedido(key, ch):
    http_json(f"{URL}/rest/v1/resumo_pedidos?chave=eq.{urllib.parse.quote(ch)}", sb_headers(key, {"Prefer": "return=minimal"}), method="DELETE")


if __name__ == "__main__":
    cliente = None
    if os.environ.get("ANTHROPIC_API_KEY"):
        import anthropic
        cliente = anthropic.Anthropic()

    if "--teste" in sys.argv:
        print(json.dumps(processar(cliente, sys.argv[sys.argv.index("--teste") + 1]), ensure_ascii=False, indent=2)); sys.exit(0)

    key = chave()
    pedidos = [p["chave"] for p in (sb_select(key, "resumo_pedidos?select=chave&chave=like.d:*&order=pedido_em.asc&limit=50") or [])]
    if not pedidos:
        print("Nenhuma cidade pedida."); sys.exit(0)
    hoje = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT00:00:00Z")
    try:
        feitos_hoje = len(sb_select(key, f"diarios?select=ibge&gerado_em=gte.{hoje}&modelo=not.is.null&limit=5000") or [])
    except RuntimeError as e:
        print(f"Tabela diarios ainda não existe? Rode a migração 007. ({str(e)[:120]})"); sys.exit(0)
    feitos = 0
    for ch in pedidos[:POR_RODADA * 2]:
        ibge = ch.split(":", 1)[1]
        usa_ia = cliente if feitos_hoje + feitos < LIMITE_DIA else None
        try:
            linha = processar(usa_ia, ibge)
            linha["gerado_em"] = dt.datetime.now(dt.timezone.utc).isoformat()
            sb_upsert(key, "diarios", [linha], "ibge", log=False)
            apagar_pedido(key, ch)
            if linha.get("modelo"):
                feitos += 1
            print(f"  ✓ {ibge} {linha.get('municipio') or ''}: " + (f"{len(linha['itens'])} destaques" if linha["coberto"] else "fora do Querido Diário"))
        except Exception as e:
            print(f"  {ch}: {type(e).__name__}: {str(e)[:200]}")
        if feitos >= POR_RODADA:
            break
    print(f"Pronto! {feitos} resumo(s) de diário com IA. Hoje: {feitos_hoje + feitos}/{LIMITE_DIA}.")
