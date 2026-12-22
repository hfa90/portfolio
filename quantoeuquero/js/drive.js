// Backup no Google Drive da própria pessoa. Usa a permissão drive.file: o app só enxerga os arquivos que ele mesmo criou.
// Sem biblioteca externa: login por redirecionamento e chamadas diretas à API.
(function () {
  'use strict';
  const ID = window.QEQ_GOOGLE || '', SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3/files', KEEP = 10;
  const K = 'quantoeuquero:drive', home = () => new URL('.', document.baseURI).href;
  const get = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, put = (s, k, v) => { try { if (v) s.setItem(k, JSON.stringify(v)); else s.removeItem(k); } catch { /* sem espaço */ } };
  // o token vale no máximo 1 hora e some ao fechar o app
  let tok = get(sessionStorage, K); const valid = () => !!(tok && tok.exp > Date.now() + 60000);
  function login(next) {
    const state = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    put(localStorage, K + ':ida', { state, next, at: Date.now() });
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: ID, redirect_uri: home(), response_type: 'token', scope: SCOPE, state, include_granted_scopes: 'false' }));
  }
  // Volta do Google. Devolve null se não for isso; {next} ou {error}
  function back() {
    if (!/[#&](access_token|error)=/.test(location.hash)) return null;
    const h = new URLSearchParams(location.hash.slice(1)), was = get(localStorage, K + ':ida'); put(localStorage, K + ':ida', null); history.replaceState(null, '', location.pathname);
    if (!was || h.get('state') !== was.state || Date.now() - was.at > 9e5) return { error: 'invalido' };
    if (h.get('error')) return { error: h.get('error') === 'access_denied' ? 'negado' : 'google', next: was.next };
    if (!(h.get('scope') || '').split(' ').includes(SCOPE)) return { error: 'permissao', next: was.next };
    tok = { t: h.get('access_token'), exp: Date.now() + (+h.get('expires_in') || 3600) * 1000 }; put(sessionStorage, K, tok); return { next: was.next };
  }
  async function call(url, o = {}) {
    let r; try { r = await fetch(url, { ...o, headers: { ...o.headers, Authorization: 'Bearer ' + tok.t } }); } catch { throw new Error('internet'); }
    if (r.status === 401) { tok = null; put(sessionStorage, K, null); throw new Error('sessao'); }
    if (!r.ok) { const b = await r.text().catch(() => ''); throw new Error(/storageQuotaExceeded/.test(b) ? 'cheio' : /accessNotConfigured|SERVICE_DISABLED/.test(b) ? 'desligada' : r.status === 404 ? 'sumiu' : 'google'); }
    return r;
  }
  const find = async (kind, n) => (await (await call(API + '?' + new URLSearchParams({ q: `appProperties has { key='qeq' and value='${kind}' } and trashed = false`, orderBy: 'createdTime desc', pageSize: n, fields: 'files(id,name,createdTime,appProperties)' }))).json()).files || [];
  const json = (m, b) => ({ method: m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  window.QEQDrive = {
    ready: !!ID, valid, login, back, list: () => find('backup', 30),
    async save(name, text, info) {
      const dir = (await find('pasta', 1))[0] || await (await call(API + '?fields=id', json('POST', { name: 'Quanto Eu Quero', mimeType: 'application/vnd.google-apps.folder', appProperties: { qeq: 'pasta' } }))).json();
      const sep = 'qeq' + Date.now(), meta = { name, parents: [dir.id], mimeType: 'application/json', appProperties: { qeq: 'backup', ...info } };
      await call('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + sep }, body: `--${sep}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${sep}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${sep}--` });
      // guarda os 10 mais recentes; os antigos vão para a lixeira do Drive, de onde ainda dá para recuperar
      try { for (const f of (await find('backup', 30)).slice(KEEP)) await call(`${API}/${encodeURIComponent(f.id)}?fields=id`, json('PATCH', { trashed: true })); } catch { /* a limpeza pode ficar para a próxima */ }
    },
    async read(id) { return (await call(`${API}/${encodeURIComponent(id)}?alt=media`)).text(); },
    async leave() { const t = tok; tok = null; put(sessionStorage, K, null); if (t) try { await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'token=' + encodeURIComponent(t.t) }); } catch { /* expira sozinho em até 1 hora */ } },
  };
})();
