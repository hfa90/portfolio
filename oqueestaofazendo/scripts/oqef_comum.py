"""Funções compartilhadas pelos scripts de importação (só biblioteca padrão)."""
import http.client, json, os, sys, time, urllib.error, urllib.parse, urllib.request

URL = os.environ.get("SUPABASE_URL", "https://efscsanwihzgahfhvapw.supabase.co").rstrip("/")
UA = "oqueestaofazendo-sync/1.0"


def chave(obrigatoria=True):
    k = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if obrigatoria and not k:
        sys.exit("Defina SUPABASE_SERVICE_ROLE_KEY (Settings > API Keys do Supabase).")
    return k


def http_json(url, headers=None, data=None, method=None, tentativas=4, timeout=60):
    h = {"Accept": "application/json", "User-Agent": UA, **(headers or {})}
    corpo = json.dumps(data).encode() if data is not None else None
    if corpo is not None:
        h["Content-Type"] = "application/json"
    for t in range(tentativas):
        try:
            req = urllib.request.Request(url, data=corpo, headers=h, method=method)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                txt = r.read().decode("utf-8", "replace")
                return json.loads(txt) if txt.strip() else None
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")[:300]
            if e.code in (400, 401, 403, 404, 409, 422) or t == tentativas - 1:
                raise RuntimeError(f"HTTP {e.code} em {url[:120]}: {msg}")
        except (urllib.error.URLError, TimeoutError, ConnectionError, http.client.HTTPException, json.JSONDecodeError) as e:  # inclui resposta cortada no meio (IncompleteRead)
            if t == tentativas - 1:
                raise RuntimeError(f"Falha de rede em {url[:120]}: {e}")
        time.sleep(2 * (t + 1))


def sb_headers(key, extra=None):
    return {"apikey": key, "Authorization": f"Bearer {key}", **(extra or {})}


def sb_select(key, caminho):
    return http_json(f"{URL}/rest/v1/{caminho}", sb_headers(key))


def sb_upsert(key, tabela, linhas, on_conflict, lote=1000, log=True):
    if not linhas:
        return
    h = sb_headers(key, {"Prefer": "resolution=merge-duplicates,return=minimal"})
    for i in range(0, len(linhas), lote):
        http_json(f"{URL}/rest/v1/{tabela}?on_conflict={on_conflict}", h, linhas[i:i + lote], "POST")
        if log:
            print(f"  {tabela}: {min(i + lote, len(linhas))}/{len(linhas)}", flush=True)


def sb_patch(key, caminho, dados):
    http_json(f"{URL}/rest/v1/{caminho}", sb_headers(key, {"Prefer": "return=minimal"}), dados, "PATCH")
