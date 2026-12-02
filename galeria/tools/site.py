#!/usr/bin/env python3
"""Monta dist/ — o site estático servido pelo Worker "galeria" da Cloudflare (ver wrangler.jsonc).

O Worker está ligado ao GitHub pelo Workers Builds (danielpaz/galeriabr, branch main). A cada push:
  comando de build: python3 tools/site.py      comando de deploy: npx wrangler deploy
Cada página de sites.json vira dist/<caminho>.html; com html_handling "auto-trailing-slash" o Worker serve /sifr a
partir de sifr.html e redireciona /sifr.html → /sifr (os mesmos endereços do Google Sites). A página inicial vira
dist/index.html. Também gera sitemap.xml, robots.txt, _headers, _redirects e 404.html.
Google Analytics: se tools/analytics.json tiver o ID do GA4, a tag entra no <head> de cada página de dist/ (como o
Google Sites fazia em volta dos apps); os arquivos de apps/ e o index.html do repositório continuam sem rastreamento.
Uso local: python3 tools/site.py [saida]   (padrão: dist)  ·  testar: npx wrangler dev
"""
import json, os, re, shutil, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://www.galer.ia.br"

def tag_ga():
    ga = json.load(open(os.path.join(RAIZ, "tools", "analytics.json"), encoding="utf-8")).get("ga4", "").strip()
    if not ga:
        print("aviso: tools/analytics.json sem ID do GA4 — site sem Analytics"); return ""
    assert re.fullmatch(r"G-[A-Z0-9]{4,16}", ga), ga
    return (f'<script async src="https://www.googletagmanager.com/gtag/js?id={ga}"></script>'
            f"<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}"
            f"gtag('js',new Date());gtag('config','{ga}');</script>")

def com_tag(html, tag):
    if not tag: return html
    i = html.find("<head>"); assert i >= 0
    i = html.find(">", html.find("<meta charset", i)) + 1 or i + 6
    return html[:i] + "\n" + tag + html[i:]

def main(out):
    out = os.path.join(RAIZ, out)
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    m = json.load(open(os.path.join(RAIZ, "sites.json"), encoding="utf-8"))
    tag = tag_ga()
    vistos = set()
    for p in m["paginas"]:
        c = p["caminho"].strip("/")
        nome = "index.html" if not c else c + ".html"
        assert "/" not in c and nome not in vistos, p
        vistos.add(nome)
        html = open(os.path.join(RAIZ, p["arquivo"]), encoding="utf-8").read()
        open(os.path.join(out, nome), "w", encoding="utf-8").write(com_tag(html, tag))
    shutil.copyfile(os.path.join(RAIZ, "sitemap.xml"), os.path.join(out, "sitemap.xml"))
    shutil.copyfile(os.path.join(RAIZ, "assets", "favicon.png"), os.path.join(out, "favicon.png"))
    w = lambda n, s: open(os.path.join(out, n), "w", encoding="utf-8").write(s)
    w("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    w("_headers", "/*\n"
      "  X-Content-Type-Options: nosniff\n"
      "  Referrer-Policy: strict-origin-when-cross-origin\n"
      "  Cache-Control: public, max-age=0, must-revalidate\n"
      "/favicon.png\n  Cache-Control: public, max-age=86400\n")
    w("_redirects", "/index / 301\n")
    w("404.html", '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">'
      '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
      '<title>Página não encontrada · galer.ia.br</title><link rel="icon" href="/favicon.png">'
      '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F3F1EC;color:#191A1C;'
      'font:17px/1.5 system-ui,sans-serif;text-align:center;padding:24px}a{color:#191A1C;font-weight:650}'
      'h1{font-size:1.6rem;margin:0 0 .4em}</style></head><body><main><h1>Esta página não está no acervo.</h1>'
      '<p>This page is not in the collection · Esta página no está en el acervo.</p>'
      f'<p><a href="{SITE}/">galer.ia.br</a></p></main></body></html>')
    print(out, len(os.listdir(out)), "arquivos")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "dist")
