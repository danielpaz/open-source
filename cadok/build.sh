#!/bin/sh
# Build do Cloudflare Pages: publica só o necessário em dist/, com o app servido na raiz.
set -e
rm -rf dist && mkdir dist
cp cadok.html dist/index.html
cp og.png robots.txt _headers _redirects dist/
# Páginas de SEO (críticas, batimentos, prazos, entradas), 404 e sitemap, geradas dos dados do app
node seo/gerar.mjs cadok.html dist
# Identifica a versão publicada (commit e data) para conferir o deploy em /version.txt
printf 'commit=%s\nbuild=%s\n' "${GITHUB_SHA:-local}" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > dist/version.txt
