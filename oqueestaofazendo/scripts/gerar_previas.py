"""
Gera uma página estática + imagem de prévia (1200x630) para cada link curto, em
s/<codigo>/index.html e s/<codigo>/og.png. Assim WhatsApp, Facebook e X mostram
o político/projeto certo em vez da prévia genérica do site.

Requer Pillow (pip install pillow). Usa só a chave pública (anon) do config.js.
  python scripts/gerar_previas.py            # só os links novos
  python scripts/gerar_previas.py --todas    # refaz todas
"""
import html, json, os, re, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
from oqef_comum import URL, http_json

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.environ.get("SITE_URL", "https://haydenfernandes.com.br/oqueestaofazendo/")
CAMARA = "https://dadosabertos.camara.leg.br/api/v2"
SENADO = "https://legis.senado.leg.br/dadosabertos"
UFS = dict(AC="Acre", AL="Alagoas", AP="Amapá", AM="Amazonas", BA="Bahia", CE="Ceará", DF="Distrito Federal", ES="Espírito Santo",
           GO="Goiás", MA="Maranhão", MT="Mato Grosso", MS="Mato Grosso do Sul", MG="Minas Gerais", PA="Pará", PB="Paraíba", PR="Paraná",
           PE="Pernambuco", PI="Piauí", RJ="Rio de Janeiro", RN="Rio Grande do Norte", RS="Rio Grande do Sul", RO="Rondônia", RR="Roraima",
           SC="Santa Catarina", SP="São Paulo", SE="Sergipe", TO="Tocantins")
CARGO = {"PREFEITO": "Prefeito(a)", "VICE-PREFEITO": "Vice-prefeito(a)", "VEREADOR": "Vereador(a)", "DEPUTADO ESTADUAL": "Deputado(a) Estadual",
         "DEPUTADO DISTRITAL": "Deputado(a) Distrital", "GOVERNADOR": "Governador(a)", "VICE-GOVERNADOR": "Vice-governador(a)",
         "SENADOR": "Senador(a)", "DEPUTADO FEDERAL": "Deputado(a) Federal"}


def anon_key():
    txt = open(os.path.join(RAIZ, "assets", "js", "config.js"), encoding="utf-8").read()
    return re.search(r"SUPABASE_ANON_KEY:\s*'([^']+)'", txt).group(1)


KEY = anon_key()
H = {"apikey": KEY, "Authorization": f"Bearer {KEY}"}


def sb(caminho):
    return http_json(f"{URL}/rest/v1/{caminho}", H) or []


def stat_votos(casa, pid):
    a = sb(f"alinhamento?casa=eq.{casa}&parlamentar_id=eq.{pid}")
    if not a:
        return None
    a = a[0]
    if casa == "camara" and a.get("com_orientacao"):
        return f"Votou com o governo em {round(100 * a['com_governo'] / a['com_orientacao'])}% das votações"
    if a.get("validos"):
        return f"Votou com a maioria em {round(100 * a['com_maioria'] / a['validos'])}% das votações"
    return None


def descrever(path):
    """-> (kicker, titulo, linha_destaque, descricao)"""
    m = re.match(r"#/p/(camara|senado|local)/([\w-]+)", path)
    if m:
        casa, pid = m.groups()
        if casa == "camara":
            d = http_json(f"{CAMARA}/deputados?id={pid}") or {}
            d = (d.get("dados") or [{}])[0]
            nome, sub = d.get("nome", "Deputado(a)"), f"Deputado(a) Federal · {d.get('siglaPartido', '')}-{d.get('siglaUf', '')}"
        elif casa == "senado":
            l = http_json(f"{SENADO}/senador/lista/atual.json")
            ps = l["ListaParlamentarEmExercicio"]["Parlamentares"]["Parlamentar"]
            i = next((p["IdentificacaoParlamentar"] for p in ps if p["IdentificacaoParlamentar"]["CodigoParlamentar"] == pid), {})
            nome, sub = i.get("NomeParlamentar", "Senador(a)"), f"Senador(a) · {i.get('SiglaPartidoParlamentar', '')}-{i.get('UfParlamentar', '')}"
        else:
            e = (sb(f"eleitos?id=eq.{pid}&select=nome,cargo,partido,uf,municipio_nome") or [{}])[0]
            nome = e.get("nome", "Político(a)")
            sub = f"{CARGO.get(e.get('cargo'), e.get('cargo', ''))} · {e.get('partido', '')}-{e.get('uf', '')}" + (f" · {e['municipio_nome']}" if e.get("municipio_nome") else "")
        destaque = stat_votos(casa, pid) if casa != "local" else None
        return sub, nome, destaque or "Você sabe o que essa pessoa está fazendo com o seu voto?", f"{nome} ({sub}): projetos, votos, gastos e ficha. Fiscalize e comente."
    m = re.match(r"#/m/(camara|senado)/([\w-]+)", path)
    if m:
        casa, pid = m.groups()
        if casa == "camara":
            x = (http_json(f"{CAMARA}/proposicoes/{pid}") or {}).get("dados", {})
            sigla, ementa, sit = f"{x.get('siglaTipo')} {x.get('numero')}/{x.get('ano')}", x.get("ementa") or "", (x.get("statusProposicao") or {}).get("descricaoSituacao")
        else:
            x = http_json(f"{SENADO}/processo/{pid}") or {}
            sigla, ementa, sit = x.get("identificacao", ""), (x.get("conteudo") or {}).get("ementa") or "", x.get("situacaoAtual")
        v = sb(f"votacoes?casa=eq.{casa}&proposicao_id=eq.{pid}&order=data.desc&limit=1&select=sim,nao,resultado")
        destaque = f"Plenário: {v[0]['resultado'] or ''} · {v[0]['sim']} sim × {v[0]['nao']} não" if v else (f"Situação: {sit}" if sit else "Você apoia? Vote no termômetro do povo.")
        return ("Câmara dos Deputados" if casa == "camara" else "Senado Federal"), f"{sigla} — {ementa}", destaque, f"{sigla}: {ementa}"[:300]
    m = re.match(r"#/v/(camara|senado|assembleia)/([\w-]+)(?:/([A-Z]{2}))?", path)
    if m:
        casa, vid, uf = m.groups()
        v = (sb(f"votacoes?id=eq.{casa}:{vid}&select=titulo,proposicao_sigla,ementa,resultado,sim,nao,uf") or [{}])[0]
        titulo = v.get("titulo") or v.get("proposicao_sigla") or "Votação no plenário"
        casa_nome = {"camara": "Câmara dos Deputados", "senado": "Senado Federal", "assembleia": f"Assembleia Legislativa · {v.get('uf') or ''}"}[casa]
        destaque = f"{v.get('resultado') or ''} · {v.get('sim', 0)} sim × {v.get('nao', 0)} não"
        if uf and casa != "assembleia":
            b = sb(f"votos_uf?votacao_id=eq.{casa}:{vid}&uf=eq.{uf}")
            if b:
                destaque = f"Bancada de {UFS.get(uf, uf)}: {b[0]['sim']} sim × {b[0]['nao']} não"
        return casa_nome, titulo, destaque, f"Veja como cada político votou: {titulo}. {(v.get('ementa') or '')[:200]}"
    m = re.match(r"#/uf/([A-Z]{2})(?:/cidade/(\d+))?", path)
    if m:
        uf, mun = m.groups()
        if mun:
            e = (sb(f"eleitos?municipio_ibge=eq.{mun}&cargo=eq.PREFEITO&select=municipio_nome,nome,partido") or [{}])[0]
            cidade = e.get("municipio_nome", "sua cidade")
            return UFS.get(uf, uf), f"Prefeitura e vereadores de {cidade}", f"Prefeito(a): {e.get('nome', '')} ({e.get('partido', '')})" if e else "", f"Quem manda em {cidade} - {uf} e o que estão fazendo."
        return "Fiscalize seu estado", f"Quem representa {UFS.get(uf, uf)}", "Senadores, deputados, governo, prefeitos e vereadores", f"Veja o que os políticos de {UFS.get(uf, uf)} estão fazendo."
    m = re.match(r"#/pauta/([0-9a-f-]{36})", path)
    if m:
        p = (sb(f"pautas?id=eq.{m.group(1)}&select=emoji,titulo,resumo,status") or [{}])[0]
        st = {"em_discussao": "Em discussão", "em_votacao": "Em votação", "aprovada_camara": "Aprovada na Câmara", "aprovada_senado": "Aprovada no Senado",
              "aprovada": "Aprovada no Congresso", "rejeitada": "Rejeitada", "sancionada": "Virou lei", "vetada": "Vetada", "promulgada": "Promulgada",
              "em_vigor": "Em vigor", "suspensa": "Suspensa", "arquivada": "Arquivada"}.get(p.get("status"), "")
        return "Em pauta", p.get("titulo", "Em pauta no Brasil"), (f"{st} · Você apoia? Comente" if st else "Você apoia? Comente"), (p.get("resumo") or "")[:300]
    m = re.match(r"#/cobranca/([0-9a-f-]{36})", path)
    if m:
        c = (sb(f"cobrancas?id=eq.{m.group(1)}&select=titulo,descricao,municipio_nome,uf,apoios,status") or [{}])[0]
        st = {"aberta": "Aguardando resposta", "respondida": "Prefeitura respondeu", "resolvida": "Resolvida", "nao_resolvida": "Não resolvida"}.get(c.get("status"), "")
        return (f"Cobrança · {c.get('municipio_nome', '')}-{c.get('uf', '')}", c.get("titulo", "Cobrança para a prefeitura"),
                f"🙋 {c.get('apoios', 0)} apoios · {st}", f"{c.get('titulo', '')}: {(c.get('descricao') or '')[:240]}")
    if path.startswith("#/pautas"):
        return "Em pauta", "O que o Brasil está discutindo", "PECs, projetos e leis até a decisão final", "Veja o que está em pauta, vote no termômetro e comente."
    if path.startswith("#/cobre") or path.startswith("#/cobrar"):
        return "Cobre a prefeitura", "Buraco, lixo, poste apagado? Cobre com foto!", "A cobrança vai para o e-mail oficial da prefeitura", "Publique sua cobrança com foto, junte apoios e veja a nota da prefeitura."
    return "Fiscalize seus políticos", "O que estão Fazendo?", "Senadores, deputados, prefeitos e vereadores na palma da mão", "Fiscalize. Comente. Espalhe."


def fonte(tam, negrito=True):
    for f in (["DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"] if negrito
              else ["DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "C:/Windows/Fonts/arial.ttf"]):
        try:
            return ImageFont.truetype(f, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def imagem(destino, kicker, titulo, destaque):
    W, H_ = 1200, 630
    img = Image.new("RGB", (W, H_), "#111827")
    d = ImageDraw.Draw(img)
    d.rectangle([0, H_ - 14, W, H_], fill="#FFD23F")
    icon = Image.open(os.path.join(RAIZ, "assets", "img", "icon-512.png")).convert("RGBA").resize((150, 150))
    img.paste(icon, (64, 60), icon)
    d.text((236, 82), "O que estão", font=fonte(34), fill="#FFD23F")
    d.text((236, 120), "FAZENDO?", font=fonte(64), fill="#ffffff")
    d.text((64, 250), kicker.upper()[:60], font=fonte(26), fill="#94a3b8")
    linhas = textwrap.wrap(titulo, 34)[:3]
    if len(textwrap.wrap(titulo, 34)) > 3:
        linhas[-1] = linhas[-1][:31] + "…"
    y = 292
    for l in linhas:
        d.text((64, y), l, font=fonte(52), fill="#ffffff"); y += 64
    if destaque:
        d.rounded_rectangle([64, y + 18, 64 + min(1072, 26 + int(d.textlength(destaque[:70], font=fonte(28)))), y + 70], 26, fill="#FFD23F")
        d.text((80, y + 28), destaque[:70], font=fonte(28), fill="#111827")
    d.text((64, H_ - 58), SITE.replace("https://", "").rstrip("/"), font=fonte(24, False), fill="#64748b")
    img.save(destino, optimize=True)


def pagina(code, path, kicker, titulo, destaque, desc):
    url = f"{SITE}s/{code}/"
    alvo = f"{SITE}{path}"
    t = html.escape(f"{titulo[:90]} · O que estão Fazendo?")
    return f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<title>{t}</title><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{html.escape(desc)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="O que estão Fazendo?">
<meta property="og:title" content="{t}"><meta property="og:description" content="{html.escape((destaque + ' · ' if destaque else '') + desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{url}og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="{html.escape(alvo)}">
<meta http-equiv="refresh" content="0; url={html.escape(alvo)}"><link rel="icon" href="../../assets/img/icon.svg">
<style>body{{font-family:system-ui,sans-serif;background:#FFD23F;display:grid;place-items:center;min-height:100vh;margin:0}}a{{color:#111827;font-weight:700}}</style>
</head><body><p>Abrindo… <a href="{html.escape(alvo)}">clique aqui se não abrir</a></p>
<script>location.replace({json.dumps(alvo)})</script></body></html>"""


if __name__ == "__main__":
    todas = "--todas" in sys.argv
    links = sb("short_links?select=code,path&order=created_at.asc&limit=10000")
    feitos = 0
    for l in links:
        code, path = l["code"], l["path"]
        if not re.fullmatch(r"[A-Za-z0-9]{5,10}", code) or not path.startswith("#/"):
            continue
        pasta = os.path.join(RAIZ, "s", code)
        if os.path.exists(os.path.join(pasta, "index.html")) and not todas:
            continue
        try:
            kicker, titulo, destaque, desc = descrever(path)
        except Exception as e:
            print("  sem detalhes para", code, type(e).__name__); kicker, titulo, destaque, desc = descrever("#/")
        os.makedirs(pasta, exist_ok=True)
        imagem(os.path.join(pasta, "og.png"), kicker, titulo, destaque)
        open(os.path.join(pasta, "index.html"), "w", encoding="utf-8").write(pagina(code, path, kicker, titulo, destaque, desc))
        feitos += 1
    print(f"{feitos} prévias geradas ({len(links)} links no total)")
