#!/usr/bin/env python3
"""Remove os CNAMEs que apontam para o Google Sites (ghs.googlehosted.com) em todas as zonas da conta Cloudflare.

- www.galer.ia.br: o CNAME é apagado; o domínio personalizado do Worker "galeria" cria o registro novo no deploy.
- Demais nomes (www dos domínios próprios, subdomínios antigos): o CNAME vira um AAAA 100:: proxiado, para que as
  Redirect Rules que levam a www.galer.ia.br/<pasta> continuem funcionando sem nenhum vínculo com o Google.

Uso (GitHub Actions, workflow "DNS: sair do Google Sites"):  python3 tools/dns_google_sites.py [listar|aplicar]
Requer CLOUDFLARE_API_TOKEN com Zone · DNS · Edit (e Zone · Read) nas zonas envolvidas.
"""
import json, os, sys, urllib.request

API = "https://api.cloudflare.com/client/v4"
TOKEN = os.environ["CLOUDFLARE_API_TOKEN"]
ALVO = "ghs.googlehosted.com"
WORKER_HOST = "www.galer.ia.br"


def req(metodo, caminho, corpo=None):
    r = urllib.request.Request(API + caminho, method=metodo, headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"},
                               data=json.dumps(corpo).encode() if corpo is not None else None)
    try:
        with urllib.request.urlopen(r) as resp:
            d = json.load(resp)
    except urllib.error.HTTPError as e:
        d = json.load(e)
    if not d.get("success"):
        raise SystemExit(f"Erro da API em {metodo} {caminho}: {d.get('errors')}")
    return d


def main(modo, nomes=""):
    so = {n.strip().lower() for n in nomes.split(",") if n.strip()}
    zonas = req("GET", "/zones?per_page=50")["result"]
    if modo == "ver":  # mostra todos os registros dos nomes pedidos
        for z in zonas:
            for r in req("GET", f"/zones/{z['id']}/dns_records?per_page=500")["result"]:
                if r["name"].lower() in so:
                    print(f"  {r['name']}  {r['type']} → {r['content']}  (proxiado: {r.get('proxied')})")
        return
    print(f"Zonas acessíveis: {', '.join(z['name'] for z in zonas)}")
    achados = []
    for z in zonas:
        if z["name"] == "galer.ia.br":
            for r in req("GET", f"/zones/{z['id']}/dns_records?name={WORKER_HOST}&per_page=50")["result"]:
                print(f"  [{WORKER_HOST}] {r['type']} → {r['content']} (proxiado: {r.get('proxied')}, id {r['id']})")
        regs = req("GET", f"/zones/{z['id']}/dns_records?type=CNAME&per_page=500")["result"]
        for r in regs:
            if r["content"].rstrip(".").lower().endswith(ALVO) and (not so or r["name"].lower() in so):
                achados.append((z, r))
    if not achados:
        print("Nenhum CNAME para o Google Sites encontrado.")
        return
    for z, r in achados:
        acao = "apagar" if r["name"] == WORKER_HOST or modo == "apagar" else "trocar por AAAA 100:: proxiado"
        print(f"- {r['name']}  CNAME → {r['content']}  (proxiado: {r['proxied']})  ⇒ {acao}")
    if modo not in ("aplicar", "apagar"):
        print("\nModo listar: nada foi alterado.")
        return
    for z, r in achados:
        req("DELETE", f"/zones/{z['id']}/dns_records/{r['id']}")
        if r["name"] != WORKER_HOST and modo != "apagar":
            req("POST", f"/zones/{z['id']}/dns_records", {"type": "AAAA", "name": r["name"], "content": "100::", "proxied": True,
                                                         "comment": "galer.ia: substitui o CNAME do Google Sites (Redirect Rule)"})
        print(f"ok: {r['name']}")
    print("\nPronto.")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "listar", sys.argv[2] if len(sys.argv) > 2 else "")
