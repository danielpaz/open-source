# Ferramentas de geração

Tudo o que está em `standalone/`, `addon/apps-script/App.html`, `addon/listagem/`, `brand/` e no site é gerado a partir de `src/`. Para mudar o app, edite os arquivos de `src/` e rode a geração.

| Fonte | O que é |
|---|---|
| `src/app.html` | O app completo (é também a versão publicada no Claude) |
| `src/addon-client.js` | A camada do complemento: lê e grava na planilha, uma aba por projeto |
| `addon/apps-script/Code.gs`, `appsscript.json` | O servidor do complemento (editados à mão) |
| `tools/site/content.py` | Textos das páginas /sheets, /privacy, /terms e /support (EN/PT/ES) |
| `tools/listing/listing.py` | Textos da listagem no Marketplace (EN/PT/ES) |

## Requisitos

- Node.js 18 ou mais novo e Python 3.10 ou mais novo
- `npm install` (fontes, renderizador de SVG, canvas e jsdom para os testes)
- `pip install -r tools/requirements.txt` (o Playwright só é necessário para refazer as capturas de tela; depois rode `playwright install chromium`)

## Gerar tudo

```bash
npm install
pip install -r tools/requirements.txt
npm run build          # tudo, inclusive capturas de tela
npm run build:fast     # sem refazer as capturas
npm test               # só os testes do complemento
```

| Script | Gera |
|---|---|
| `brand/make_brand.py`, `brand/render.js`, `brand/pixel16.py`, `brand/sheet.py` | `brand/`: logos SVG/PNG, favicons (ICO com 16 px desenhado pixel a pixel), ícones de app e a prancha da identidade |
| `build_standalone.py` | `standalone/marcopolo.html`, autocontido e offline |
| `build_addon.py` | `addon/apps-script/App.html` |
| `listing/assets.py`, `listing/listing.py`, `listing/shots.py` | `addon/listagem/`: ícones, banner, `LISTAGEM.md` e as capturas de tela (geradas num Chromium com o App.html real) |
| `site/build_site.py`, `site/og_images.py`, `site/build_pages.py` | `dist/site/`: o site completo para publicar em www.marcopolo.website |

As capturas de tela e o projeto de exemplo usam datas relativas ao dia em que a geração roda.
