#!/usr/bin/env bash
# Gera todas as versões do Marco Polo a partir de src/:
#   brand/                       logos, ícones e favicons
#   standalone/marcopolo.html    versão autocontida
#   addon/apps-script/App.html   cliente do complemento do Google Sheets
#   addon/listagem/              material da listagem no Marketplace
#   dist/site/                   site www.marcopolo.website (com /sheets, /privacy, /terms e /support)
#   dist/google-sites/           kit para criar essas páginas no Google Sites
# Uso: bash tools/build.sh            (tudo)
#      bash tools/build.sh --no-shots (sem refazer as capturas de tela, que precisam do Playwright)
set -euo pipefail
cd "$(dirname "$0")/.."
SHOTS=1; [ "${1:-}" = "--no-shots" ] && SHOTS=0
run() { printf '\n▸ %s\n' "$*"; "$@"; }
[ -d node_modules/@fontsource/instrument-sans ] || run npm install
run python3 tools/brand/make_brand.py
run node tools/brand/render.js brand
run python3 tools/brand/pixel16.py
run python3 tools/brand/sheet.py
run python3 tools/build_standalone.py
run python3 tools/build_addon.py
run python3 tools/listing/assets.py
run python3 tools/listing/listing.py
if [ "$SHOTS" = 1 ]; then
  if python3 -c "import playwright" 2>/dev/null; then run python3 tools/listing/shots.py; run node tools/listing/hero.js
  else echo "  (capturas puladas: instale com  pip install playwright && playwright install chromium)"; fi
fi
run python3 tools/site/build_site.py
run python3 tools/site/og_images.py
run python3 tools/site/build_pages.py
run python3 tools/site/google_sites_kit.py
run node tools/site/google_sites_headers.js
run node addon/tests/run-tests.js
printf '\n✓ Pronto.\n'
