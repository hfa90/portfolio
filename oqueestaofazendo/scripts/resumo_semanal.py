"""
Envia o RESUMO SEMANAL por e-mail para quem ativou a opção no perfil.
Para cada político/projeto seguido: propostas novas, votos da semana e comentários novos.

Variáveis de ambiente:
  SUPABASE_SERVICE_ROLE_KEY   (obrigatória)
  SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS, SMTP_FROM
  SITE_URL (padrão: https://haydenfernandes.com.br/oqueestaofazendo/)

  python scripts/resumo_semanal.py --dry-run    # monta os e-mails e mostra, sem enviar
"""
import datetime as dt, html, os, smtplib, ssl, sys, urllib.parse
from email.message import EmailMessage
from oqef_comum import URL, chave, http_json, sb_headers, sb_patch, sb_select

SITE = os.environ.get("SITE_URL", "https://haydenfernandes.com.br/oqueestaofazendo/")
CAMARA = "https://dadosabertos.camara.leg.br/api/v2"
SENADO = "https://legis.senado.leg.br/dadosabertos"
DIAS = 7


def novidades(key, target, desde):
    k, casa, pid = target.split(":", 2)
    itens = []
    try:
        if k == "p" and casa == "camara":
            d = http_json(f"{CAMARA}/proposicoes?idDeputadoAutor={pid}&dataApresentacaoInicio={desde}&itens=20&ordem=DESC&ordenarPor=id") or {}
            for p in d.get("dados", [])[:5]:
                itens.append(f"Apresentou <b>{html.escape(p['siglaTipo'])} {p['numero']}/{p['ano']}</b>: {html.escape((p.get('ementa') or '')[:160])}")
        if k == "p" and casa == "senado":
            d = http_json(f"{SENADO}/processo?codigoParlamentarAutor={pid}&dataInicioApresentacao={desde}") or []
            for p in d[:5]:
                itens.append(f"Apresentou <b>{html.escape(p.get('identificacao') or '')}</b>: {html.escape((p.get('ementa') or '')[:160])}")
        if k == "p" and casa in ("camara", "senado"):
            v = sb_select(key, f"votos?select=voto,votacoes(proposicao_sigla,resultado)&casa=eq.{casa}&parlamentar_id=eq.{pid}&data=gte.{desde}&order=data.desc&limit=6") or []
            for x in v:
                vt = x.get("votacoes") or {}
                itens.append(f"Votou <b>{html.escape(x['voto'])}</b> em {html.escape(vt.get('proposicao_sigla') or 'votação no plenário')} ({html.escape((vt.get('resultado') or '').lower())})")
        if k == "m":
            v = sb_select(key, f"votacoes?select=data,resultado,sim,nao&casa=eq.{casa}&proposicao_id=eq.{pid}&data=gte.{desde}&order=data.desc") or []
            for x in v:
                itens.append(f"Foi a votação no plenário: <b>{html.escape(x.get('resultado') or '')}</b> ({x['sim']} sim × {x['nao']} não)")
        c = sb_select(key, f"comments?select=id&target=eq.{urllib.parse.quote(target)}&created_at=gte.{desde}") or []
        if c:
            itens.append(f"{len(c)} comentário{'s' if len(c) > 1 else ''} novo{'s' if len(c) > 1 else ''} na discussão")
    except RuntimeError as e:
        print("   aviso:", e)
    return itens


def montar(nome, blocos):
    corpo = "".join(
        f'''<tr><td style="padding:14px 0;border-top:1px solid #eee">
        <a href="{SITE}#/{t.replace(':', '/', 2)}" style="font-weight:800;font-size:16px;color:#111827;text-decoration:none">{html.escape(label)}</a>
        <ul style="margin:8px 0 0;padding-left:18px;color:#374151;font-size:14px;line-height:1.5">{''.join(f'<li>{i}</li>' for i in itens)}</ul></td></tr>'''
        for t, label, itens in blocos)
    return f'''<!DOCTYPE html><html lang="pt-BR"><body style="margin:0;background:#f7f6f2;font-family:Segoe UI,Arial,sans-serif;color:#111827">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:22px;border:1px solid #e7e5e0;overflow:hidden">
<tr><td style="background:#FFD23F;padding:22px 26px"><img src="{SITE}assets/img/logo.png" width="230" alt="O que estão Fazendo?" style="display:block"></td></tr>
<tr><td style="padding:26px">
<h1 style="font-size:24px;margin:0 0 6px">👀 Sua semana de fiscalização</h1>
<p style="margin:0 0 6px;color:#374151">Oi, {html.escape(nome)}! Olha o que fizeram quem você segue nos últimos {DIAS} dias:</p>
<table width="100%" cellpadding="0" cellspacing="0">{corpo}</table>
<p style="margin:22px 0 0"><a href="{SITE}#/perfil/favoritos" style="background:#111827;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">Ver tudo no site</a></p>
</td></tr></table>
<p style="font-size:12px;color:#9ca3af;max-width:560px">Você recebe este resumo porque ativou no seu perfil. Para parar, desative em
<a href="{SITE}#/perfil/editar" style="color:#6b7280">Meu perfil › Editar</a>.</p>
</td></tr></table></body></html>'''


def enviar(dest, assunto, html_txt):
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = assunto, os.environ["SMTP_FROM"], dest
    msg.set_content("Seu resumo semanal está em HTML. Abra em um app de e-mail compatível: " + SITE)
    msg.add_alternative(html_txt, subtype="html")
    host, port = os.environ["SMTP_HOST"], int(os.environ.get("SMTP_PORT") or "587")
    if port == 465:
        with smtplib.SMTP_SSL(host, port, context=ssl.create_default_context()) as s:
            s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"]); s.send_message(msg)
    else:
        with smtplib.SMTP(host, port) as s:
            s.starttls(context=ssl.create_default_context()); s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"]); s.send_message(msg)


if __name__ == "__main__":
    dry = "--dry-run" in sys.argv
    key = chave()
    if not dry and not all(os.environ.get(v) for v in ("SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM")):
        sys.exit("SMTP não configurado (SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM): nada enviado.")
    desde = (dt.date.today() - dt.timedelta(days=DIAS)).isoformat()
    perfis = sb_select(key, "profiles?select=id,display_name&resumo_semanal=eq.true") or []
    print(f"{len(perfis)} pessoas com resumo ativado")
    enviados = 0
    for p in perfis:
        favs = sb_select(key, f"favoritos?select=target,label&user_id=eq.{p['id']}") or []
        blocos = [(f["target"], f.get("label") or f["target"], itens) for f in favs if (itens := novidades(key, f["target"], desde))]
        if not blocos:
            continue
        user = http_json(f"{URL}/auth/v1/admin/users/{p['id']}", sb_headers(key)) or {}
        email = user.get("email")
        if not email:
            continue
        corpo = montar(p["display_name"].split(" ")[0], blocos)
        if dry:
            print(f"- {p['display_name']}: {sum(len(b[2]) for b in blocos)} novidades"); continue
        try:
            enviar(email, "👀 O que estão fazendo? Seu resumo da semana", corpo)
            sb_patch(key, f"profiles?id=eq.{p['id']}", {"ultimo_resumo": dt.datetime.now(dt.timezone.utc).isoformat()})
            enviados += 1
        except Exception as e:  # um e-mail com problema não pode parar os outros
            print("   falha ao enviar para um usuário:", type(e).__name__)
    print(f"Enviados: {enviados}")
