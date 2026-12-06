"""
Envia por e-mail as cobranças novas para os contatos oficiais de cada cidade
(tabela contatos_oficiais, cadastrada pela moderação) e para os perfis oficiais
verificados daquela cidade. Uma mensagem por destinatário, com todas as
cobranças novas da cidade. Só envia cobranças publicadas há mais de 1 hora
(tempo para a moderação ocultar abusos) e ainda não enviadas.

  $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role>"
  $env:SMTP_HOST = "smtp-relay.brevo.com"; $env:SMTP_USER = "..."; $env:SMTP_PASS = "..."; $env:SMTP_FROM = "O que estão Fazendo? <nao-responda@seudominio>"
  python scripts/enviar_cobrancas.py            # envia
  python scripts/enviar_cobrancas.py --teste    # só mostra o que seria enviado
"""
import datetime as dt, html, os, sys, urllib.parse
from oqef_comum import URL, chave, sb_patch, sb_select
from resumo_semanal import enviar as enviar_smtp

SITE = os.environ.get("SITE_URL", "https://haydenfernandes.com.br/oqueestaofazendo/")
CAT = {"buraco": "🕳️ Buraco na rua", "lixo": "🗑️ Lixo e entulho", "iluminacao": "💡 Iluminação", "agua_esgoto": "🚰 Água e esgoto",
       "alagamento": "🌊 Alagamento", "calcada": "🚶 Calçada", "arvore": "🌳 Árvore e poda", "transporte": "🚌 Ônibus", "saude": "🏥 Saúde",
       "escola": "🏫 Escola e creche", "seguranca": "🚨 Segurança", "animais": "🐕 Animais", "barulho": "🔊 Barulho", "outro": "📣 Outro"}


def foto(path):
    return f"{URL}/storage/v1/object/public/cobrancas/{urllib.parse.quote(path)}"


def montar(cidade, uf, lista):
    e = html.escape
    itens = "".join(f"""
      <tr><td style="padding:14px 0;border-bottom:1px solid #eee">
        {f'<img src="{foto(c["fotos"][0])}" width="560" style="width:100%;max-width:560px;border-radius:12px;display:block;margin-bottom:10px" alt="">' if c.get("fotos") else ''}
        <div style="font-size:12px;font-weight:700;color:#6b7280">{e(CAT.get(c["categoria"], c["categoria"]))} · {e(", ".join(x for x in [c.get("endereco"), c.get("bairro")] if x) or cidade)}</div>
        <div style="font-size:18px;font-weight:800;margin:4px 0">{e(c["titulo"])}</div>
        <div style="font-size:15px;color:#374151;white-space:pre-wrap">{e(c["descricao"])}</div>
        <div style="font-size:13px;margin-top:8px">🙋 {c["apoios"]} pessoa(s) apoiam ·
          <a href="{SITE}#/cobranca/{c['id']}" style="color:#111827;font-weight:700">ver e responder</a>
          {f' · <a href="https://www.google.com/maps?q={c["lat"]},{c["lng"]}" style="color:#111827">mapa</a>' if c.get("lat") else ''}</div>
      </td></tr>""" for c in lista)
    return f"""<!DOCTYPE html><html><body style="margin:0;background:#f7f6f2;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#111827">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:18px;overflow:hidden">
<tr><td style="background:#FFD23F;padding:22px 24px"><div style="font-size:13px;font-weight:700">O que estão</div><div style="font-size:26px;font-weight:900">FAZENDO<span style="color:#E5484D">?</span></div></td></tr>
<tr><td style="padding:22px 24px">
  <h1 style="font-size:22px;margin:0 0 8px">{len(lista)} cobrança(s) de moradores de {e(cidade)}/{e(uf)}</h1>
  <p style="margin:0 0 6px;color:#374151">Moradores publicaram as cobranças abaixo, com fotos, na plataforma cidadã <b>O que estão Fazendo?</b>. Elas são públicas e ficam abertas até que quem cobrou avalie se o problema foi resolvido.</p>
  <p style="margin:0 0 10px;color:#374151"><b>Como responder:</b> a prefeitura pode pedir um perfil oficial verificado em <a href="{SITE}#/verificacao">{SITE}#/verificacao</a> e responder cada cobrança publicamente. A rapidez e a taxa de solução formam a nota da prefeitura no site.</p>
  <table width="100%" cellpadding="0" cellspacing="0">{itens}</table>
  <p style="font-size:12px;color:#6b7280;margin-top:18px">Você recebe este e-mail porque este endereço está publicado como canal oficial de atendimento de {e(cidade)}. Para corrigir ou deixar de receber, responda pelo formulário <a href="{SITE}#/correcao">{SITE}#/correcao</a>.</p>
</td></tr></table></td></tr></table></body></html>"""


if __name__ == "__main__":
    teste = "--teste" in sys.argv
    if not teste and not all(os.environ.get(v) for v in ("SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM")):
        print("SMTP não configurado (SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM): nenhuma cobrança enviada. Use o botão 'Mandar por e-mail' do site enquanto isso.")
        sys.exit(0)
    key = chave()
    limite = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=1)).isoformat()
    cobs = sb_select(key, "cobrancas?select=id,uf,municipio_ibge,municipio_nome,categoria,titulo,descricao,endereco,bairro,lat,lng,fotos,apoios"
                          f"&oculta=eq.false&email_enviado_em=is.null&created_at=lt.{urllib.parse.quote(limite)}&order=created_at.asc&limit=1000") or []
    if not cobs:
        print("Nenhuma cobrança nova para enviar."); sys.exit(0)
    por_cidade = {}
    for c in cobs:
        por_cidade.setdefault(c["municipio_ibge"], []).append(c)
    enviados = 0
    for ibge, lista in por_cidade.items():
        contatos = sb_select(key, f"contatos_oficiais?select=email,nome&municipio_ibge=eq.{ibge}&ativo=eq.true") or []
        oficiais = sb_select(key, f"politicos_verificados?select=email_oficial,nome&municipio_ibge=eq.{ibge}&status=eq.aprovado&email_oficial=not.is.null") or []
        dest = sorted({x["email"].strip().lower() for x in contatos} | {x["email_oficial"].strip().lower() for x in oficiais})
        cidade, uf = lista[0]["municipio_nome"], lista[0]["uf"]
        if not dest:
            print(f"  {cidade}/{uf}: {len(lista)} cobrança(s), mas nenhum e-mail oficial cadastrado (cadastre em #/admin/contatos)")
            continue
        corpo = montar(cidade, uf, lista)
        assunto = f"{len(lista)} cobrança(s) de moradores de {cidade}/{uf} — O que estão Fazendo?"
        ok = False
        for d in dest:
            if teste:
                print(f"  [teste] {d}: {assunto}"); continue
            try:
                enviar_smtp(d, assunto, corpo); ok = True; enviados += 1
                print(f"  enviado para {d} ({cidade}/{uf}, {len(lista)} cobrança(s))")
            except Exception as e:
                print(f"  ERRO ao enviar para {d}: {type(e).__name__}: {str(e)[:150]}")
        if ok:
            agora = dt.datetime.now(dt.timezone.utc).isoformat()
            ids = ",".join(c["id"] for c in lista)
            sb_patch(key, f"cobrancas?id=in.({ids})", {"email_enviado_em": agora})
    print(f"Pronto! {enviados} e-mail(s) enviado(s).")
