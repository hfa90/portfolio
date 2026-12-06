"""
"O que a prefeitura publicou": resume o diário oficial de uma cidade em
linguagem simples, a partir do projeto Querido Diário (Open Knowledge Brasil).

SEM inteligência artificial (custo zero): o robô procura no texto do diário
os atos que importam (compras, contratos, obras, leis, decretos, nomeações,
concursos), tira o valor, o objeto e a empresa, e escreve frases prontas com
explicações de cada tipo de ato.

O site pede (fila resumo_pedidos, chave d:<código IBGE>) quando alguém abre a
página do diário de uma cidade sem resumo recente.

  python scripts/resumir_diarios.py                  # processa a fila
  python scripts/resumir_diarios.py --teste 3304557  # resume e só mostra (não grava)
"""
import datetime as dt, json, re, sys, urllib.parse, urllib.request
from oqef_comum import chave, http_json, sb_headers, sb_select, sb_upsert, URL, UA

QD = "https://queridodiario.ok.org.br/api"
POR_RODADA = 10
MAX_EDICOES = 3
MAX_ITENS = 8

# ---------------------------------------------------------------- regras
RE_VALOR = re.compile(r"R\$\s*([\d.]{1,15},\d{2})")
RE_EMPRESA = re.compile(r"\b([A-ZÀ-Ú0-9][A-ZÀ-Ú0-9&.,'\- ]{3,90}?\s(?:LTDA|S\.?\s?A\.?|S/A|EIRELI|EPP|ME))(?=[\s,.;)-]|$)")
RE_OBJETO = re.compile(
    r"(?:cujo objeto (?:é|e|refere-se [àa]|consiste (?:em|n[ao]))|objeto:|objeto d[oa] (?:contrato|licita[cç][aã]o|preg[aã]o|processo):?|"
    r"objetivando a\b|visando [àa]\b|referente [àa]\b|tendo por objeto (?:a|o)?)\s*(.{15,220}?)(?:[.;]\s|\s+valor\b|,\s(?:no valor|pelo valor|com prazo|pelo per[ií]odo|conforme|nos termos|com fundamento|para atender)|$)",
    re.I | re.S)
RE_OBJETO2 = re.compile(r"\b((?:aquisi[cç][aã]o|contrata[cç][aã]o|presta[cç][aã]o de servi[cç]os?|fornecimento|loca[cç][aã]o|execu[cç][aã]o (?:de|da|do|das|dos) obras?)\s+(?:de|da|do|das|dos)\s.{10,180}?)(?:[.;]\s|\s+valor\b|,\s(?:no valor|pelo valor|com prazo|pelo per[ií]odo|conforme|nos termos|para atender)|$)", re.I | re.S)
# só o cabeçalho do ato (começo da linha, em maiúsculas, com data), não as citações a outras leis
RE_LEI = re.compile(r"(?m)^[ \t]*(LEI(?: COMPLEMENTAR)?|DECRETO)(?: MUNICIPAL)?\s+N[º°O.]*\s*([\d.]+)\s*,?\s*DE\s+\d{1,2}[^\n]{0,40}\n+\s*((?:(?!\n\s*\n).){20,400})", re.S)
RE_OBRA = re.compile(r"(?<!m[ãa]o de )\bobras?\b|paviment|recapeamento|drenagem|conten[cç][aã]o|constru[cç][aã]o|reforma|engenharia", re.I)
# só aceita como "empresa" nomes com cara de empresa: nunca nome de pessoa
RE_EMPRESA_OK = re.compile(r"LTDA|S\.?\s?A\.?\b|S/A|EIRELI|COM[EÉ]RCIO|SERVI[CÇ]OS|ENGENHARIA|CONSTRU|TECNOLOGIA|DISTRIBUI|IND[UÚ]STRIA|ASSOCIA|INSTITUTO|FUNDA[CÇ]", re.I)
RUIM_OBJETO = re.compile(r"^(?:o |a )?(?:processo|objeto|presente|referido)\b|processo n[º°o]", re.I)

CATS = [  # (categoria, emoji, regex que identifica)
    ("Compras e contratos", "🛒", re.compile(r"preg[aã]o|licita[cç]|dispensa|inexigib|contrat|aquisi[cç][aã]o|registro de pre[cç]os|extrato d|termo aditivo|ata de registro", re.I)),
    ("Concursos", "📝", re.compile(r"concurso p[uú]blico|processo seletivo", re.I)),
    ("Dinheiro e impostos", "💰", re.compile(r"\bIPTU\b|\bISS\b|tribut|\btaxa\b|tarifa|cr[eé]dito (?:suplementar|adicional|especial)|or[cç]amento", re.I)),
]
ASSUNTO = [  # emoji pelo assunto
    ("🏥", re.compile(r"sa[uú]de|hospital|m[eé]dic|medicament|UBS|UPA|farm[aá]c", re.I)),
    ("🏫", re.compile(r"escola|educa[cç]|creche|ensino|merenda|aluno", re.I)),
    ("🚌", re.compile(r"[ôo]nibus|transporte|tr[aâ]nsito|mobilidade", re.I)),
    ("🗑️", re.compile(r"\blixo\b|res[ií]duos|limpeza urbana|coleta", re.I)),
    ("💡", re.compile(r"ilumina[cç][aã]o|energia el[eé]trica|lumin[aá]ria", re.I)),
    ("💻", re.compile(r"computador|inform[aá]tica|software|tecnologia da informa", re.I)),
    ("🌳", re.compile(r"\bpra[cç]a\b|parque|arboriza|meio ambiente", re.I)),
    ("🍽️", re.compile(r"aliment|g[eê]neros aliment|refei[cç]", re.I)),
]
MODALIDADES = [  # (regex, nome, explicação simples)
    (re.compile(r"inexigib", re.I), "Sem disputa (inexigibilidade)", "Compra sem disputa de preço porque, segundo a prefeitura, só esse fornecedor pode atender."),
    (re.compile(r"dispensa", re.I), "Sem licitação (dispensa)", "Compra sem licitação. A lei permite em alguns casos, como valor baixo ou emergência."),
    (re.compile(r"registro de pre[cç]os|ata de registro", re.I), "Registro de preços", "A prefeitura trava o preço agora e compra aos poucos, quando precisar."),
    (re.compile(r"preg[aã]o", re.I), "Pregão", "Uma disputa de preços: ganha quem oferecer o menor valor."),
    (re.compile(r"concorr[eê]ncia", re.I), "Concorrência", "Licitação para compras e obras maiores, com mais regras."),
    (re.compile(r"aditivo|prorroga", re.I), "Contrato esticado", "Um contrato que já existia foi prorrogado ou mudou de valor."),
    (re.compile(r"homolog|adjudic", re.I), "Resultado de licitação", "A licitação terminou e a prefeitura confirmou quem ganhou."),
]
JURIDIQUES = [(r"\bdisp[õo]e sobre\b", "trata de"), (r"\binstitui\b", "cria"), (r"\bautoriza o poder executivo a\b", "autoriza a prefeitura a"),
              (r"\bpoder executivo\b", "prefeitura"), (r"\bno [âa]mbito d[oa] munic[ií]pio\b", "na cidade"), (r"\be d[áa] outras provid[êe]ncias\b", "")]


def limpa(t):
    t = re.sub(r"-\n(\w)", r"\1", t)          # palavra quebrada no fim da linha
    return re.sub(r"\s+", " ", t).strip(" .,;:-")


def frase(t, n=150):
    t = limpa(t)
    letras = [c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras) > len(letras) * 0.45:      # texto quase todo em maiúsculas
        t = t.lower()
    else:   # palavras gritadas soltas ("ALTERA o Decreto") viram minúsculas
        t = " ".join(w.lower() if w.isupper() and len(w) > 3 and w.isalpha() else w for w in t.split())
    t = t[:1].upper() + t[1:]
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + "…"


def simplifica(t):
    for a, b in JURIDIQUES:
        t = re.sub(a, b, t, flags=re.I)
    return re.sub(r"\s+,", ",", re.sub(r"\s{2,}", " ", t)).strip(" ,.")


def valor_num(v):
    return float(v.replace(".", "").replace(",", "."))


def valor_txt(x):
    if x >= 1e9: return f"R$ {x / 1e9:.1f} bilhões".replace(".", ",")
    if x >= 1e6: return f"R$ {x / 1e6:.1f} milhões".replace(".", ",").replace(",0 ", " ")
    if x >= 1e3: return f"R$ {round(x / 1e3):,} mil".replace(",", ".")
    return f"R$ {x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def emoji_assunto(t, padrao):
    for e, r in ASSUNTO:
        if r.search(t):
            return e
    return padrao


def blocos(txt):
    for b in re.split(r"\n\s*\n", txt):
        b = b.strip()
        if len(b) < 120 or b.count("....") > 2:
            continue
        letras = sum(c.isalpha() for c in b)
        if letras < len(b) * 0.6 or b.count(" - ") > 6:    # tabelas, listas de processos
            continue
        yield b[:2500]


def item_compra(b, cat, emo):
    valores = [valor_num(v) for v in RE_VALOR.findall(b)]
    objeto = None
    for r in (RE_OBJETO, RE_OBJETO2):
        for m in r.finditer(b):
            o = frase(re.sub(r"^(?:a|o)\s+", "", limpa(m.group(1))), 110)
            if len(o) >= 15 and not RUIM_OBJETO.search(o):
                objeto = o
                break
        if objeto:
            break
    if not objeto:
        return None
    if RE_OBRA.search(objeto):
        cat, emo = "Obras", "🚧"
    mod = next(((n, e) for r, n, e in MODALIDADES if r.search(b)), None)
    emp = RE_EMPRESA.search(b)
    empresa = None
    if emp and RE_EMPRESA_OK.search(emp.group(1)):
        nome = re.split(r"\s(?:E|e)\s(?=[A-ZÀ-Ú])", emp.group(1))[-1] if re.search(r"MUNICIPA|SECRETARIA|PREFEITURA|GUARDA", emp.group(1), re.I) else emp.group(1)
        empresa = limpa(nome).title().replace(" S.a", " S.A.")
    valor = max(valores) if valores else 0
    partes = []
    if valor: partes.append(f"Valor: {valor_txt(valor)}.")
    if empresa and len(empresa) < 70: partes.append(f"Empresa: {empresa}.")
    if mod: partes.append(mod[1])
    titulo = f"{mod[0]}: {objeto[0].lower() + objeto[1:]}" if mod else objeto
    return {"emoji": emoji_assunto(b, emo), "categoria": cat, "titulo": frase(titulo, 120), "explica": " ".join(partes) or "Ato publicado no diário oficial.",
            "_peso": valor + (1 if mod else 0), "_chave": objeto.lower()[:60]}


def itens_lei(txt):
    out = []
    for m in RE_LEI.finditer(txt):
        tipo, num, ementa = m.group(1).title(), m.group(2).strip("."), m.group(3)
        em = simplifica(frase(ementa, 200))
        if len(em) < 20 or re.match(r"(o|a) prefeit|no uso|de autoria|\d", em, re.I):
            continue
        out.append({"emoji": "📜", "categoria": "Leis e decretos", "titulo": f"{tipo} nº {num}: {em[0].lower() + em[1:]}"[:140],
                    "explica": ("Lei nova da cidade: foi aprovada pelos vereadores e sancionada pela prefeitura." if tipo.startswith("Lei")
                                else "Decreto é uma ordem da prefeitura, sem precisar passar pela Câmara de vereadores."),
                    "_peso": 5e5, "_chave": f"{tipo}{num}"})
    return out


def pessoal(txt):
    n = len(re.findall(r"\bnomear\b|\bnomeia\b|\bnomeado\b|\bnomeada\b", txt, re.I))
    e = len(re.findall(r"\bexonerar\b|\bexonera\b|\bexonerado\b|\bexonerada\b", txt, re.I))
    if n + e < 3:
        return None
    return {"emoji": "👔", "categoria": "Nomeações e cargos", "titulo": f"{n} nomeações e {e} exonerações",
            "explica": "Entra e sai de gente em cargos da prefeitura. Cargos em comissão (de confiança) são escolhidos pelo prefeito sem concurso.",
            "_peso": 4e5, "_chave": "pessoal"}


def analisa(eds_txt):
    """eds_txt: [(edicao, texto)]. Devolve (resumo, itens)."""
    candidatos, contagem, maior = [], {}, None
    for n, (e, txt) in enumerate(eds_txt):
        achados = itens_lei(txt)
        p = pessoal(txt)
        if p: achados.append(p)
        concursos = 0
        for b in blocos(txt):
            for cat, emo, r in CATS:
                if r.search(b):
                    if cat == "Compras e contratos":
                        it = item_compra(b, cat, emo)
                        if it:
                            achados.append(it)
                    elif cat == "Concursos":
                        concursos += 1
                    break
        if concursos:   # avisos de concurso têm nomes de candidatos: só contamos
            achados.append({"emoji": "📝", "categoria": "Concursos", "titulo": f"{concursos} aviso{'s' if concursos > 1 else ''} de concurso ou seleção",
                            "explica": "Editais, inscrições, resultados ou convocações. Se você está participando, confira o diário original.",
                            "_peso": 3e5, "_chave": "concursos"})
        for it in achados:
            it["data"], it["url"] = e["date"], e.get("url")
            contagem[it["categoria"]] = contagem.get(it["categoria"], 0) + 1
            if it["categoria"] in ("Compras e contratos", "Obras") and (not maior or it["_peso"] > maior["_peso"]):
                maior = it
        candidatos += achados
    # escolhe os mais relevantes, sem repetir, no máximo 3 por categoria
    vistos, por_cat, itens = set(), {}, []
    for it in sorted(candidatos, key=lambda x: -x["_peso"]):
        if it["_chave"] in vistos or por_cat.get(it["categoria"], 0) >= 3:
            continue
        vistos.add(it["_chave"]); por_cat[it["categoria"]] = por_cat.get(it["categoria"], 0) + 1
        itens.append({k: v for k, v in it.items() if not k.startswith("_")})
        if len(itens) >= MAX_ITENS:
            break
    if not itens:
        return None, []
    nomes = {"Compras e contratos": ("compra ou contrato", "compras e contratos"), "Obras": ("obra", "obras"),
             "Leis e decretos": ("lei ou decreto", "leis e decretos"), "Concursos": ("bloco de avisos de concurso", "blocos de avisos de concurso")}
    lista = [f"{v} {nomes[k][v > 1]}" for k, v in sorted(contagem.items(), key=lambda x: -x[1]) if k in nomes]
    p = next((i for i in itens if i["categoria"] == "Nomeações e cargos"), None)
    if p:
        lista.append(p["titulo"])
    resumo = "Nesse período, o diário trouxe " + (", ".join(lista[:-1]) + " e " + lista[-1] if len(lista) > 1 else lista[0]) + "."
    if maior and maior["_peso"] > 1000:
        resumo += f" O maior valor: {valor_txt(maior['_peso'])}, em “{frase(maior['titulo'], 90)}”."
    return resumo, itens


# ---------------------------------------------------------------- Querido Diário
def qd(caminho, **q):
    return http_json(f"{QD}/{caminho}?{urllib.parse.urlencode(q)}", timeout=90)


def baixar_txt(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read(4_000_000).decode("utf-8", "replace")


def edicoes(ibge):
    """Devolve (municipio, uf, lista de edições recentes) ou None se a cidade não está no Querido Diário."""
    d = qd("gazettes", territory_ids=ibge, size=10, sort_by="descending_date") or {}
    gs = d.get("gazettes") or []
    if not gs:
        return None
    ultima = dt.date.fromisoformat(gs[0]["date"])
    recentes = [g for g in gs if dt.date.fromisoformat(g["date"]) >= ultima - dt.timedelta(days=14)]
    return gs[0].get("territory_name"), gs[0].get("state_code"), recentes


def processar(ibge):
    info = edicoes(ibge)
    if not info:
        return {"ibge": int(ibge), "coberto": False, "edicoes": [], "itens": [], "resumo": None, "periodo": None, "ultima": None, "modelo": "regras"}
    municipio, uf, eds = info
    textos = []
    for e in eds[:MAX_EDICOES]:
        try:
            if e.get("txt_url"):
                textos.append((e, baixar_txt(e["txt_url"])))
        except Exception as ex:
            print(f"    edição {e['date']}: não baixou o texto ({ex})")
    resumo, itens = analisa(textos) if textos else (None, [])
    return {"ibge": int(ibge), "municipio": municipio, "uf": uf, "coberto": True, "ultima": eds[0]["date"],
            "edicoes": [{"data": e["date"], "url": e.get("url"), "extra": bool(e.get("is_extra_edition"))} for e in eds],
            "periodo": f'{eds[-1]["date"]} a {eds[0]["date"]}', "itens": itens, "resumo": resumo, "modelo": "regras"}


def apagar_pedido(key, ch):
    http_json(f"{URL}/rest/v1/resumo_pedidos?chave=eq.{urllib.parse.quote(ch)}", sb_headers(key, {"Prefer": "return=minimal"}), method="DELETE")


if __name__ == "__main__":
    if "--teste" in sys.argv:
        print(json.dumps(processar(sys.argv[sys.argv.index("--teste") + 1]), ensure_ascii=False, indent=2)); sys.exit(0)

    key = chave()
    try:
        pedidos = [p["chave"] for p in (sb_select(key, "resumo_pedidos?select=chave&chave=like.d:*&order=pedido_em.asc&limit=50") or [])]
    except RuntimeError as e:
        print(f"Não consegui ler a fila ({str(e)[:120]})"); sys.exit(0)
    if not pedidos:
        print("Nenhuma cidade pedida."); sys.exit(0)
    feitos = 0
    for ch in pedidos[:POR_RODADA]:
        ibge = ch.split(":", 1)[1]
        try:
            linha = processar(ibge)
            linha["gerado_em"] = dt.datetime.now(dt.timezone.utc).isoformat()
            sb_upsert(key, "diarios", [linha], "ibge", log=False)
            apagar_pedido(key, ch)
            feitos += 1
            print(f"  ✓ {ibge} {linha.get('municipio') or ''}: " + (f"{len(linha['itens'])} destaques" if linha["coberto"] else "fora do Querido Diário"))
        except Exception as e:
            print(f"  {ch}: {type(e).__name__}: {str(e)[:200]}")
    print(f"Pronto! {feitos} cidade(s).")
