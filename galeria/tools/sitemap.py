#!/usr/bin/env python3
"""Gera sitemap.xml (todas as páginas de sites.json) e worker-sitemap.js (o Worker da Cloudflare que o serve).

O Google Sites não publica sitemap.xml com domínio próprio. O sitemap mora em https://mapa.galer.ia.br/sitemap.xml
(Worker na zona galer.ia.br) e é enviado no Search Console da propriedade de domínio sc-domain:galer.ia.br,
que aceita URLs de www.galer.ia.br listadas num sitemap de outro subdomínio.
Uso: python3 tools/sitemap.py   (depois colar tools/worker-sitemap.js no Worker e reenviar o sitemap)
"""
import json, os, datetime
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://www.galer.ia.br"

def main():
    d = json.load(open(os.path.join(RAIZ, "sites.json"), encoding="utf-8"))
    hoje = datetime.date.today().isoformat()
    linhas = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for p in d["paginas"]:
        loc = BASE + ("/" if p["caminho"] == "/" else p["caminho"])
        pri = "1.0" if p["caminho"] == "/" else "0.8"
        linhas.append(f"  <url><loc>{loc}</loc><lastmod>{hoje}</lastmod><priority>{pri}</priority></url>")
    linhas.append("</urlset>")
    xml = "\n".join(linhas) + "\n"
    open(os.path.join(RAIZ, "sitemap.xml"), "w", encoding="utf-8").write(xml)
    robots = f"User-agent: *\nAllow: /\nSitemap: https://mapa.galer.ia.br/sitemap.xml\n"
    js = ("// Gerado por tools/sitemap.py — não editar à mão.\n"
          f"const SITEMAP = {json.dumps(xml)};\nconst ROBOTS = {json.dumps(robots)};\n"
          "export default {\n  async fetch(req) {\n    const p = new URL(req.url).pathname;\n"
          "    if (p === '/robots.txt') return new Response(ROBOTS, {headers: {'content-type': 'text/plain; charset=utf-8'}});\n"
          "    if (p === '/' || p === '/sitemap.xml') return new Response(SITEMAP, {headers: {'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600'}});\n"
          "    return Response.redirect('https://www.galer.ia.br/', 301);\n  }\n};\n")
    open(os.path.join(RAIZ, "tools", "worker-sitemap.js"), "w", encoding="utf-8").write(js)
    print(len(d["paginas"]), "URLs")

if __name__ == "__main__":
    main()
