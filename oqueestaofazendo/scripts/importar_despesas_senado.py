"""
Importa os gastos da cota parlamentar dos senadores (CEAPS) do ano atual e do anterior
para public.despesas_senado.

  python scripts/importar_despesas_senado.py
"""
import datetime as dt
from oqef_comum import chave, http_json, sb_upsert

API = "https://adm.senado.gov.br/adm-dadosabertos/api/v1/senadores/despesas_ceaps/{ano}"

if __name__ == "__main__":
    key = chave()
    ano = dt.date.today().year
    for a in (ano - 1, ano):
        dados = http_json(API.format(ano=a), timeout=180) or []
        linhas = [{
            "id": d["id"], "cod_senador": str(d["codSenador"]), "ano": d["ano"], "mes": d.get("mes"),
            "tipo": (d.get("tipoDespesa") or "").strip()[:300], "fornecedor": (d.get("fornecedor") or "").strip()[:200],
            "documento": (d.get("documento") or "")[:60], "data": (d.get("data") or None),
            "valor": round(float(d.get("valorReembolsado") or 0), 2),
        } for d in dados if d.get("id") is not None]
        print(f"{a}: {len(linhas)} despesas")
        sb_upsert(key, "despesas_senado", linhas, "id")
    print("Pronto!")
