"""
"Explica pra mim": escreve resumos lúdicos e sem juridiquês dos projetos
(PL, PEC, MP, votações e pautas) com o Claude e guarda na tabela `resumos`.

Só trabalha com a fila `resumo_pedidos`: o site pede quando alguém clica em
"Explica pra mim" num projeto que ainda não tem resumo. Cada resumo fica gravado
e é reaproveitado para sempre (a IA nunca roda duas vezes para o mesmo projeto).
(Com RESUMO_VOTADOS=1 também resume sozinho os projetos votados na semana.)

O texto que o Claude resume é SEMPRE o oficial (API da Câmara/Senado ou o banco
do site), nunca o texto enviado pelo navegador.

Custo: cada resumo é curto (~1.500 tokens). Há um teto diário de resumos
(RESUMO_LIMITE_DIA, padrão 150) para a conta nunca fugir do controle.

  $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role>"; $env:ANTHROPIC_API_KEY = "<chave>"
  python scripts/resumir_pls.py              # processa a fila
  python scripts/resumir_pls.py --teste ID   # resume m:camara:ID e só mostra (não grava)
"""
import datetime as dt, json, os, re, sys, urllib.parse
from oqef_comum import chave, http_json, sb_headers, sb_select, sb_upsert, URL

MODELO = "claude-opus-5-5"
POR_RODADA = int(os.environ.get("RESUMO_POR_RODADA", "12"))
LIMITE_DIA = int(os.environ.get("RESUMO_LIMITE_DIA", "150"))
CAMARA = "https://dadosabertos.camara.leg.br/api/v2"
SENADO = "https://legis.senado.leg.br/dadosabertos"

SISTEMA = """Você escreve para o site cidadão brasileiro "O que estão Fazendo?", que explica política para gente comum.
Sua tarefa: explicar um projeto de lei (ou PEC, medida provisória, votação) em português do Brasil bem simples, sem formalidade, com leveza e bom humor, como um amigo explicando no grupo da família.

Regras:
- Seja neutro e apartidário. Não diga se o projeto é bom ou ruim, não elogie nem critique políticos ou partidos.
- Baseie-se SÓ no texto oficial recebido. Não invente números, datas, valores ou efeitos que o texto não diz. Se a ementa for vaga, diga isso de um jeito simples ("o texto não detalha como...").
- Troque juridiquês por palavras do dia a dia. Nada de "dispõe", "outrossim", "no âmbito de".
- Frases curtas. Pode usar 1 emoji por campo, no máximo.
- "quem_ganha" e "quem_perde" descrevem quem é afetado, de forma equilibrada; se ninguém perde de verdade, diga quem paga a conta ou "ninguém perde diretamente".
- "na_sua_vida" é um exemplo concreto e cotidiano ("Imagine que você...").
- "palavras": até 4 termos difíceis que aparecem no texto, com significado simples. Lista vazia se não houver.
- "quiz": uma afirmação de verdade-ou-mito sobre o projeto que ajude a entender o que ele faz (ou não faz), com a resposta e uma explicação curta e divertida.
- Lembre que um projeto ainda não é lei até ser aprovado e sancionado/promulgado; não fale como se já valesse, a menos que seja medida provisória ou que o texto diga que já é lei."""

ESQUEMA = {
    "type": "object",
    "properties": {
        "emoji": {"type": "string", "description": "um emoji que represente o tema"},
        "frase": {"type": "string", "description": "a explicação em UMA frase curta, até 140 caracteres"},
        "o_que_muda": {"type": "string", "description": "2 ou 3 frases curtas sobre o que muda na prática"},
        "quem_ganha": {"type": "string"},
        "quem_perde": {"type": "string"},
        "na_sua_vida": {"type": "string"},
        "palavras": {"type": "array", "items": {"type": "object", "properties": {
            "termo": {"type": "string"}, "significa": {"type": "string"}},
            "required": ["termo", "significa"], "additionalProperties": False}},
        "quiz": {"type": "object", "properties": {
            "afirmacao": {"type": "string"}, "verdade": {"type": "boolean"}, "explica": {"type": "string"}},
            "required": ["afirmacao", "verdade", "explica"], "additionalProperties": False},
    },
    "required": ["emoji", "frase", "o_que_muda", "quem_ganha", "quem_perde", "na_sua_vida", "palavras", "quiz"],
    "additionalProperties": False,
}


def limpa(t):
    return re.sub(r"\s+", " ", str(t or "")).strip()


def fonte(key, ch):
    """Devolve (sigla, texto oficial) da chave, ou None se não achar."""
    tipo, casa, ident = ch.split(":", 2)
    q = urllib.parse.quote
    if tipo == "m" and casa == "camara":
        d = (http_json(f"{CAMARA}/proposicoes/{q(ident)}") or {}).get("dados") or {}
        if not d.get("ementa"):
            return None
        sigla = f'{d.get("siglaTipo")} {d.get("numero")}/{d.get("ano")}'
        txt = f'{sigla} ({d.get("descricaoTipo") or ""}).\nEmenta: {limpa(d["ementa"])}'
        if d.get("ementaDetalhada"):
            txt += f'\nDetalhes: {limpa(d["ementaDetalhada"])}'
        if d.get("keywords"):
            txt += f'\nPalavras-chave: {limpa(d["keywords"])}'
        return sigla, txt
    if tipo == "m" and casa == "senado":
        x = http_json(f"{SENADO}/processo/{q(ident)}") or {}
        em = (x.get("conteudo") or {}).get("ementa")
        if not em:
            return None
        sigla = x.get("identificacao") or "Matéria do Senado"
        return sigla, f'{sigla} ({x.get("descricaoSigla") or ""}), no Senado.\nEmenta: {limpa(em)}'
    if tipo == "m" and casa == "local":
        r = sb_select(key, f"proposicoes_locais?select=sigla,tipo,ementa&id=eq.{q(ident)}") or []
        if not r:
            return None
        return r[0]["sigla"], f'{r[0]["sigla"]} ({r[0].get("tipo") or ""}), de uma casa legislativa local.\nEmenta: {limpa(r[0]["ementa"])}'
    if tipo == "v":
        r = sb_select(key, f"votacoes?select=casa,uf,titulo,proposicao_sigla,ementa,descricao,resultado&id=eq.{q(casa + ':' + ident)}") or []
        if not r or not (r[0].get("ementa") or r[0].get("descricao")):
            return None
        v = r[0]
        sigla = v.get("proposicao_sigla") or v.get("titulo") or "Votação"
        onde = {"camara": "na Câmara dos Deputados", "senado": "no Senado", "assembleia": f'na Assembleia Legislativa {v.get("uf") or ""}'}.get(v["casa"], "")
        txt = f"Votação {onde} sobre {sigla}."
        if v.get("titulo"):
            txt += f'\nTítulo: {limpa(v["titulo"])}'
        if v.get("ementa"):
            txt += f'\nEmenta: {limpa(v["ementa"])}'
        if v.get("descricao"):
            txt += f'\nO que foi votado: {limpa(v["descricao"])}'
        if v.get("resultado"):
            txt += f'\nResultado: {limpa(v["resultado"])}'
        return sigla, txt
    if tipo == "a":
        r = sb_select(key, f"pautas?select=titulo,tipo,resumo,o_que_muda&id=eq.{q(ident)}") or []
        if not r:
            return None
        p = r[0]
        txt = f'Assunto em pauta no noticiário ({p.get("tipo")}): {limpa(p["titulo"])}\nResumo da redação: {limpa(p.get("resumo"))}'
        if p.get("o_que_muda"):
            txt += f'\nO que muda: {limpa(p["o_que_muda"])}'
        return limpa(p["titulo"])[:60], txt
    return None


def resumir(cliente, texto):
    resp = cliente.beta.messages.create(
        model=MODELO,
        max_tokens=4000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",          # se o modelo recusar, a própria API tenta outro
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": ESQUEMA}},
        system=SISTEMA,
        messages=[{"role": "user", "content": f"Texto oficial:\n\n{texto}\n\nExplique pra mim."}],
    )
    if resp.stop_reason == "refusal":
        raise RuntimeError("o modelo não quis resumir este texto")
    if resp.stop_reason == "max_tokens":
        raise RuntimeError("resposta cortada (max_tokens)")
    bruto = next((b.text for b in resp.content if b.type == "text"), "")
    return json.loads(bruto), resp.model


def apagar_pedido(key, ch):
    http_json(f"{URL}/rest/v1/resumo_pedidos?chave=eq.{urllib.parse.quote(ch)}", sb_headers(key, {"Prefer": "return=minimal"}), method="DELETE")


if __name__ == "__main__":
    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("ANTHROPIC_API_KEY não configurada: nenhum resumo gerado (o site continua mostrando o tradutor automático).")
        sys.exit(0)
    import anthropic
    cliente = anthropic.Anthropic()

    if "--teste" in sys.argv:
        ident = sys.argv[sys.argv.index("--teste") + 1]
        ch = ident if ":" in ident else f"m:camara:{ident}"
        sigla, txt = fonte(chave(False), ch)
        print(txt, "\n---")
        print(json.dumps(resumir(cliente, txt)[0], ensure_ascii=False, indent=2))
        sys.exit(0)

    key = chave()
    hoje = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT00:00:00Z")
    feitos_hoje = len(sb_select(key, f"resumos?select=chave&created_at=gte.{hoje}&limit=5000") or [])
    vagas = min(POR_RODADA, LIMITE_DIA - feitos_hoje)
    if vagas <= 0:
        print(f"Teto do dia atingido ({feitos_hoje}/{LIMITE_DIA}). Volto amanhã.")
        sys.exit(0)

    fila = [p["chave"] for p in (sb_select(key, "resumo_pedidos?select=chave&chave=not.like.d:*&order=pedido_em.asc&limit=200") or [])]  # d:<ibge> é do resumir_diarios.py
    # Só resume o que alguém pediu clicando em "Explica pra mim" (economia de IA, decisão de 2026-12-08).
    # Para voltar a resumir sozinho os projetos votados na semana, rode com RESUMO_VOTADOS=1.
    if os.environ.get("RESUMO_VOTADOS") == "1":
        desde = (dt.date.today() - dt.timedelta(days=7)).isoformat()
        for v in sb_select(key, f"votacoes?select=id,casa,proposicao_id&data=gte.{desde}&casa=in.(camara,senado)&proposicao_id=not.is.null&order=data.desc&limit=300") or []:
            ch = f'm:{v["casa"]}:{v["proposicao_id"]}'
            if ch not in fila:
                fila.append(ch)
    if not fila:
        print("Nada para resumir."); sys.exit(0)

    ja = set()
    for i in range(0, len(fila), 100):
        lote = ",".join(f'"{c}"' for c in fila[i:i + 100])
        ja |= {r["chave"] for r in (sb_select(key, f"resumos?select=chave&chave=in.({urllib.parse.quote(lote)})") or [])}
    for ch in [c for c in fila if c in ja]:
        apagar_pedido(key, ch)
    fila = [c for c in fila if c not in ja]

    feitos = 0
    for ch in fila:
        if feitos >= vagas:
            break
        try:
            f = fonte(key, ch)
            if not f:
                print(f"  {ch}: texto oficial não encontrado, pedido descartado")
                apagar_pedido(key, ch); continue
            sigla, txt = f
            r, modelo = resumir(cliente, txt)
            sb_upsert(key, "resumos", [{
                "chave": ch, "sigla": sigla, "emoji": r["emoji"][:8], "frase": r["frase"][:300],
                "o_que_muda": r["o_que_muda"], "quem_ganha": r["quem_ganha"], "quem_perde": r["quem_perde"],
                "na_sua_vida": r["na_sua_vida"], "palavras": r["palavras"][:4], "quiz": r["quiz"],
                "ementa": txt[:4000], "modelo": modelo,
            }], "chave", log=False)
            apagar_pedido(key, ch)
            feitos += 1
            print(f"  ✓ {ch} ({sigla}): {r['frase']}")
        except anthropic.RateLimitError:
            print("  limite de uso da API atingido; continuo na próxima rodada"); break
        except anthropic.AuthenticationError:
            print("  chave da Anthropic inválida (confira o segredo OQEF_ANTHROPIC_API_KEY)"); break
        except anthropic.APIStatusError as e:
            print(f"  {ch}: erro da API {e.status_code}: {str(e.message)[:150]}")
        except anthropic.APIConnectionError:
            print(f"  {ch}: falha de rede, tento na próxima rodada")
        except Exception as e:
            print(f"  {ch}: {type(e).__name__}: {str(e)[:150]}")
    print(f"Pronto! {feitos} resumo(s) novo(s). Hoje: {feitos_hoje + feitos}/{LIMITE_DIA}.")
