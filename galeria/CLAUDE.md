# galer.ia.br — repositório do acervo

Este repositório é a **fonte da verdade** do galer.ia.br. Desde 2026-11-21 o site (https://www.galer.ia.br) é servido pelo
Worker `galeria` da Cloudflare: cada push no `main` publica (GitHub Actions). O Google Sites não é mais publicado.

## Estrutura
- `index.html` — a galeria (página inicial), gerada por `tools/home/build.py` a partir de `tools/home/template.html`.
  Os dados do acervo ficam embutidos em `const DATA = {rooms, cats, works}`; também há o JSON-LD `ItemList`
  (com `numberOfItems`), as placas estáticas de fallback (`<a class="obra">`) e o título "Todas as N obras".
  Ao incluir ou mudar uma obra: editar DATA e JSON-LD no `index.html` e rodar
  `python3 tools/home/build.py index.html index.html` (dentro de `tools/home/`), que refaz placas e contagem.
  Mudanças visuais da página inicial vão no `template.html`, nunca direto no `index.html`.
- Página inicial: herói "Hoje eu quero [verbo]" (o verbo alterna até a escolha e filtra o acervo), mosaico com uma
  pedra por obra, placas coloridas pela sala (cores em `--sagrado`, `--silencio` etc.), ficha da obra em `<dialog>`
  com anterior/próxima, filtro por sala, "Surpreenda-me" e proposta de obra recolhida em `<details>`.
- `apps/*.html` — um arquivo autocontido por app (sem dependências externas, sem rastreamento).
- Toda obra mora numa pasta do galer.ia.br (`https://www.galer.ia.br/<caminho>`, o caminho de `sites.json`): a ficha da
  galeria abre esse endereço, o DATA não tem campo de domínio próprio e canonical, og:url, hreflang e JSON-LD de cada app
  apontam para ele. Domínios próprios (regio.website, imsak.asia etc.) não aparecem como endereço da obra.
- `sites.json` — manifesto: arquivo → caminho da página no Sites, título da página no editor e sha256 do arquivo.
- `tools/tema.py` + `tools/temas/<app>.css` — estética temática de cada obra (paleta, fontes OFL embutidas via
  `tools/fontes.py`, motivos). Navegação, idiomas e temas claro/escuro seguem o padrão comum; só a estética muda.
  `@fonte … +ext` embute também o subconjunto latin-ext. Rodar `python3 tools/tema.py apps/<app>.html` reinjeta o bloco `/* tema:inicio */…/* tema:fim */`.
- `tools/galeria.py` — liga cada app ao galer.ia.br: injeta antes de `</body>` o bloco `<!-- galeria:inicio -->…<!-- galeria:fim -->`
  com um item "galer.ia" no menu do app (clonado do botão de tema, ou do último botão do `<nav>`/`<header>`, para herdar o
  visual) que abre o painel "Mais obras" (três obras da mesma sala + "Ver todas as obras", sem número, para que incluir uma obra não altere todos os apps; links em aba nova, porque o embed
  do Sites não pode navegar a página de cima). Os dados vêm do DATA do `index.html`: rodar `python3 tools/galeria.py`
  (todos os apps) depois de incluir/mudar obra ou de criar um app novo.
- `tools/sobre.py` + `tools/sobre.json` — tela **Sobre** padrão de toda obra, com o histórico do livro (ou jogo) de origem em
  PT/EN/ES: no modo `novo` cria o item Sobre como último item do menu (clonado do último, ícone de livro) e a tela dentro do
  `<main>` (ficha da obra vinda do DATA + histórico); no modo `existente` acrescenta o histórico à tela Sobre que o app já
  tem; no modo `atalho` o item do trilho abre a tela Sobre que o app já tinha fora do menu (Jogo da Vida). Conteúdo:
  `livro` (histórico do livro de origem) e/ou `como` (como a obra funciona, para as que não vêm de livro). Bloco
  `<!-- sobre:inicio -->…<!-- sobre:fim -->`, antes do bloco da galeria. Obra nova → entrada em `sobre.json` (ou tela Sobre
  escrita no próprio app, com histórico ou "como funciona"). Ordem: tema.py → trilho.py → sobre.py → galeria.py.
- O `tools/galeria.py` também garante o **trilho sem rolagem**: aperta o espaçamento e, se ainda faltar altura, junta os
  últimos itens do menu num item "Mais"; idioma, tema e galer.ia ficam sempre visíveis.
- `tools/trilho.py` + `tools/trilhos.json` — adapta apps antigos ao menu padrão sem reescrevê-los: injeta o bloco
  `<!-- trilho:inicio -->…<!-- trilho:fim -->`, que em tempo de execução move o `<nav>` do app para um trilho lateral, põe idioma e
  tema do próprio app logo abaixo do último item, cria o botão de 3 linhas e aplica o shell (só o main rola, fitVh).
  Configuração por app (seletores de nav, main, header, idioma, tema) em `trilhos.json`. Rodar antes do `galeria.py`.
- `tools/build/<app>/` — scripts idempotentes que geram ou adaptam apps específicos (rodar com o caminho do app):
  `praia` e `hashi` (build offline a partir da fonte com CDN: Tailwind compilado, bibliotecas embutidas), `ronin` e
  `microgames` (menu lateral, tema e idioma escritos no próprio app; Ronin ainda tem `idiomas.py`, que gera o jogo
  inteiro em EN/ES a partir de `i18n/{pt,en,es}.txt` — refazer com adaptar.py → idiomas.py → tema.py → galeria.py), `imsak/idiomas.py` (PT/ES a partir de `pt.json`/`es.json`)
  e `eneagram/espanhol.py` (conteúdo em espanhol a partir de `es.json`); `piqup/build.py` gera `apps/piqup.html` a partir de
  `fonte.html` (o app original PT/EN), acrescentando o espanhol (`en.txt`/`es.txt`), o menu lateral e o shell; `iching/build.py` gera
  `apps/iching.html` a partir de `template.html` + `pt.json`/`en.json`/`es.json` (os 64 hexagramas, ordem do rei Wen); `astrocat/adaptar.py` gera `apps/astrocat.html` a partir de `fonte.html` (o app Astrologia Felina original: endereço /astrocat, nome AstroCat, sem Google Fonts, header e ícones SVG para o trilho — depois tema.py → trilho.py → galeria.py); `saga/build.py` gera `apps/saga.html` a partir de `fonte.html` (A Saga do Herói, jogo arcade avulso: põe o canvas no shell padrão e cria as telas Etapas, Como jogar e Sobre — depois tema.py → galeria.py); `tuke/build.py` gera `apps/tuke.html` a partir de `fonte.html` (Tuke · Histórias do Fogo, com as jornadas O Fogo de Kuaray e Rumo ao Tataruçu: SEO, sem Google Fonts, trilho com Buscar e rótulo do tema, ?lang=, e a tela Sobre com ficha, "Como funciona" e o histórico da narrativa vindos de `sobre.json` — depois tema.py → galeria.py). Ao mudar o app na fonte, rodar o script de novo.
- Chaves de `trilhos.json`: `nav`, `main`, `header`, `item` (atributo de onde vem o `data-tela`), `titulo` (header criado
  quando `header` é null), `wrap` (cria o main quando o app não tem), `hide` (esconde controles antigos), idioma por `lang`
  (botão do app), `langOpts` (botões de opção), `langSelect` (select) ou `langJs` (código), e tema por `theme`, `themeOpts`
  ou `themeJs`.
- `docs/` — padrões obrigatórios do acervo (menu/shell e rolagem/toque).
- `tools/verificar-sites.js` + `tools/comparar.py` — conferem se o site publicado está igual ao repositório.

## Padrões dos apps (resumo — detalhes em `docs/`)
- Arquivo único, offline, mobile-first, PT/EN/ES, tema claro/escuro, `localStorage` com try/catch, SEO completo.
- Shell obrigatório: o documento nunca rola; `#app` fixo com header + linha de corpo; nav lateral no fluxo normal;
  só o `<main>` rola; `viewport-fit=cover`, `interactive-widget=resizes-content` e `fitVh()`.
- Menu lateral ocultável (botão de 3 linhas no header, estado em `localStorage`); tema e idioma dentro do trilho,
  logo abaixo do último item; listeners de navegação restritos a `nav button[data-tela]`.
- O trilho nunca rola (390×844, 375×667, 360×640 e paisagem): se faltar altura, consolidar itens.
- Toda obra tem a tela Sobre como último item do menu: histórico do livro de origem, ou, se não vem de livro, como funciona.
- Superfícies interativas seguem `docs/padrao-rolagem-toque-acervo-galer-ia.md`.

## Fluxo de trabalho
1. Editar/criar o arquivo em `apps/` (app novo: escolher o caminho curto da página, p.ex. `/kriya`).
2. Se a obra é nova ou mudou de nome/descrição: atualizar DATA e JSON-LD no `index.html` e rodar o build da página inicial.
3. Rodar `python3 tools/galeria.py` (atualiza o painel "Mais obras" de todos os apps) e `python3 tools/comparar.py` para recalcular os sha256 em `sites.json`; app novo → acrescentar a entrada lá.
4. Commit e push.
5. Publicar no Sites (abaixo) e verificar.

## Cloudflare (Worker "galeria" — site no ar desde 2026-11-21)
- `wrangler.jsonc` + `tools/site.py`: o Worker `galeria` serve o acervo como site estático. `tools/site.py` monta `dist/`
  (não versionado) a partir de `sites.json`: cada página vira `dist/<caminho>.html` (a inicial, `index.html`), mais
  `sitemap.xml`, `robots.txt`, `_headers`, `_redirects` e `404.html`. Com `html_handling: auto-trailing-slash`, `/sifr`
  serve `sifr.html` e `/sifr.html` e `/sifr/` redirecionam para `/sifr` — os mesmos endereços do Sites.
- Workers Builds (painel: Workers & Pages → galeria → Settings → Builds), ligado a `danielpaz/galeriabr`, branch `main`:
  build `python3 tools/site.py`, deploy `npx wrangler deploy`. Cada push no `main` publica; não há passo manual.
- Alternativa ao Workers Builds, sem painel: `.github/workflows/publicar.yml` (GitHub Actions) roda o mesmo build e
  `wrangler deploy` a cada push no `main`, usando o segredo `CLOUDFLARE_API_TOKEN` do repositório (token com o modelo
  "Edit Cloudflare Workers"); o primeiro deploy cria o Worker. Usar um dos dois, não ambos.
- `workers/redirecionar/` — Worker `galeria-redirecionar` (domínios personalizados): galer.ia.br sem www → mesmo caminho em
  www.galer.ia.br (301, desde 2026-11-29); astrologiafelina.com.br e catastrology.net
  (com e sem www) → /astrocat, 301 mantendo `?lang=`. Publicado no mesmo workflow. Domínio novo → mapa em `index.js` + rota em
  `wrangler.jsonc` (apagar antes o CNAME/A do nome, com o workflow DNS modo `apagar`).
- Testar local: `python3 tools/site.py && npx wrangler dev`.
- Google Analytics (GA4, conta Galer.ia): o ID fica em `tools/analytics.json`; `tools/site.py` injeta a tag no `<head>`
  de cada página de `dist/` (como o Sites fazia em volta dos apps). `apps/*.html` e `index.html` continuam sem rastreamento.
- Virada do domínio (feita uma vez, no painel): conferir a versão em `galeria.<conta>.workers.dev`; em Settings →
  Domains & Routes, adicionar o domínio personalizado `www.galer.ia.br` (antes, apagar o CNAME de `www` que aponta para
  o Google — `ghs.googlehosted.com`). Depois da virada, o Sites deixa de ser publicado e esta seção substitui a de baixo.
- Virada feita em 2026-11-21: `www.galer.ia.br` é domínio personalizado do Worker. Os CNAMEs do Google nos domínios com
  Redirect Rule viraram AAAA 100:: proxiados (`tools/dns_google_sites.py`, workflow "DNS: sair do Google Sites", input `nomes`).

## Publicar no Google Sites (OBSOLETO desde 2026-11-21 — histórico)

- Editor: https://sites.google.com/d/18qlg9E6n0TGc0-eJC_8KwRc_zSdwYtSi/edit — cada app é uma página **oculta da
  navegação** com um bloco "Incorporar" de página inteira contendo o arquivo inteiro; o acesso é pelos cards da galeria.
- Página existente: Páginas → página → bloco → Editar (lápis) → substituir o código → Próximo → Salvar.
- Página nova: "+" (ou Duplicar uma página de app) → título descritivo (ver SEO abaixo) + caminho personalizado → Ocultar da navegação →
  Adicionar incorporação → Incorporar código.
- SEO: o Google indexa só o `<head>` que o Sites gera (o app roda num iframe; title/meta/JSON-LD do app não contam). O
  título da página no editor vira o `<title>` e o `og:title`; como as páginas de app ficam ocultas da navegação, ele
  serve só a buscadores e à aba: "Nome — o que é/faz, com as palavras que se buscam" (≤ 60 caracteres, sem emoji),
  registrado em `titulo_no_sites` do `sites.json`. Renomear em Páginas → ⋮ → Propriedades só mantém o caminho se a página tiver **caminho personalizado** (Avançado); sem ele, o caminho segue o título e muda junto — toda página deve ter o caminho de `sites.json` fixado como personalizado, e depois de renomear conferir que todos os caminhos respondem 200. Favicon do
  site: `assets/favicon.png` (Configurações → Imagens da marca, escolhido do Drive). O Sites não tem meta description
  nem sitemap.xml/robots.txt com domínio próprio, e páginas de incorporação em página inteira não aceitam caixa de texto.
- Sitemap: `python3 tools/sitemap.py` gera `sitemap.xml` e `tools/worker-sitemap.js` a partir do `sites.json`; o Worker
  `galeria-sitemap` da Cloudflare serve https://mapa.galer.ia.br/sitemap.xml (e /robots.txt), enviado no Search Console
  (propriedade de domínio sc-domain:galer.ia.br). Página nova ou removida → rodar o script e atualizar o código do Worker
  (no painel ou via API `PUT /accounts/<id>/workers/scripts/galeria-sitemap/content`).
- Depois de tudo salvo: Publicar (a tela de revisão lista as páginas alteradas — conferir antes) e rodar a verificação.
- Arquivos grandes (até ~3 MB, como `apps/kriya.html`) são aceitos.
- Em sessões do Claude: o conteúdo não cabe em colagem pela conversa. Sem repositório público: numa aba do navegador interno
  em github.com (logado), `fetch('/danielpaz/galeriabr/raw/<commit>/<arquivo>',{method:'HEAD'})` devolve em `r.url` a URL
  `raw.githubusercontent.com…?token=…` (com CORS; o token vale poucos minutos — renovar a cada ~10 páginas). Na aba do editor,
  o JS busca essa URL, grava no textarea do diálogo (setter nativo + evento `input`) e uma tecla real (espaço + Backspace)
  habilita o "Próximo".

## Verificar
1. Em https://www.galer.ia.br rodar `tools/verificar-sites.js` no console e salvar a saída em `tools/publicado.json`.
2. `python3 tools/comparar.py` — lista o que difere entre site e repositório (vazio = sincronizado).

## Fora do repositório
- No Sites há duas páginas antigas da galeria arquivadas ("galer.ia .br 01-09-2026" e "galer.ia-old"), sem fonte aqui.
- Domínios próprios redirecionam (301, mantendo `?lang=`) para a pasta no galer.ia.br por Redirect Rules na Cloudflare
  (regra "galer.ia: …" em cada zona; o `www` de cada domínio está proxiado só para a regra agir — o Google Sites
  desses domínios não é mais servido): www.regio.website e www.royalstudy.online → /regio, www.imsak.asia → /imsak,
  www.specforge.online → /specforge, gliding.surf → /gliding, www.microgames.space → /microgames, tonica.garden →
  /tonica, www.tetractsys.com → /tetractsys, www.oitava.online → /oitava. Na zona galer.ia.br, os subdomínios antigos
  (amim, anjos, dons, enneagram, enoch, gliding, oitava, regio, tonica) vão para a pasta de mesmo nome e sereno → /tao;
  `www.galer.ia.br` é o domínio personalizado do Worker `galeria`. Os domínios sem www (regio.website etc.) não têm registro DNS e não
  resolvem; mahalilah.org está fora desta conta da Cloudflare.
