# Padrão de menu do acervo galer.ia.br ("shell galer.ia.br")

Extraído dos apps Oitava, Anjos, Dons & Sombras, Caminho Sereno, A Mim Mesmo e Tônica. Todo item novo do acervo
(app de arquivo único em galer.ia.br) deve usar esta estrutura de navegação.

## Anatomia
1. **`#app` em tela cheia fixa** (`position:fixed; inset:0`), coluna flex. `html,body{height:100%;overflow:hidden}` — só o `<main>` rola.
2. **Cabeçalho fino** (`<header>`, borda inferior de 1px, mesmo fundo da página, respeita `safe-area-inset`):
   - à esquerda, **botão hambúrguer** quadrado de 38–40px, borda 1px, raio 8–10px, ícone SVG de 3 traços (stroke 1.6);
   - ao lado, a **marca** do app (título em serifa/caixa alta com cor de destaque + subtítulo pequeno opcional). O `<h1>` é a marca.
3. **Corpo em linha**: trilho à esquerda + `<main>` rolável (`flex:1; min-width:0; overflow-y:auto`), conteúdo centralizado em `max-width` 680–780px.
4. **Trilho lateral (`<nav>`)**, sempre visível em qualquer largura de tela (não vira gaveta nem barra inferior no celular):
   - largura **76–78px** (96px a partir de 900px), borda direita de 1px;
   - **o trilho nunca rola** (2026-11-21): todos os itens, idioma, tema e galer.ia cabem na altura da tela (testar 390×844,
     375×667, 360×640 e paisagem 844×390). Se não couberem, consolidar itens. O `tools/galeria.py` garante isso em tempo de
     execução: aperta o espaçamento e, se preciso, junta os últimos itens num item **Mais** (lista ao lado do trilho);
     a base (idioma, tema, galer.ia) fica sempre visível;
   - **último item: Sobre** (ícone de livro), em toda obra (2026-11-21): o que a obra é e, quando vem de um livro, um breve
     histórico do livro (autor, época, origem, recepção) em PT/EN/ES; se a obra não vem de livro, explica como ela
     funciona (telas, mecânica, o que fica no aparelho). Apps antigos recebem a tela por `tools/sobre.py`;
   - botões verticais: **ícone SVG de traço 22px em cima + rótulo curto embaixo** (~.64rem, letter-spacing leve), cor `muted`;
   - item ativo: classe `on`, fundo levemente destacado (`--bg3`/wash) e cor de destaque; `aria-current="page"`;
   - foco visível: `outline 2px` na cor de destaque.
5. **Base do trilho** (`.nav-base`, empurrada para baixo com `margin-top:auto`, separada por `border-top`):
   - **Idioma**: ícone de globo + código em negrito (`PT`/`EN`/`ES`); cada toque passa para o próximo idioma;
   - **Tema**: ícone lua/sol + rótulo ("Escuro"/"Claro"); alterna claro/escuro via `data-theme` no `<html>`.
   - Não usar seletor de idioma ou botão de tema no cabeçalho: os dois ficam aqui.
6. **Hambúrguer** mostra/oculta o trilho (classe `menu-off` no `#app`), atualiza `aria-expanded`, e o estado é salvo no `localStorage` com try/catch. Por padrão o trilho começa visível.
7. **Telas baixas** (`max-height:560px`, celular deitado): trilho compacto de 56px, rótulos ocultados visualmente (continuam acessíveis), só ícones.
8. Idioma, tema e menu persistem no `localStorage` (com try/catch e fallback em memória).

## Código de referência (adaptar variáveis de cor ao tema de cada app)
```html
<div id="app">
  <header>
    <button type="button" id="btn-menu" aria-controls="nav" aria-expanded="true" aria-label="Menu">
      <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
    <div class="brand"><h1>NOME</h1><small>subtítulo</small></div>
  </header>
  <div class="body-row">
    <nav id="nav" aria-label="Seções">
      <button type="button" data-tela="inicio"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/></svg><span class="lbl">Início</span></button>
      <!-- demais seções -->
      <div class="nav-base">
        <button type="button" id="btn-lang" aria-label="Idioma"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="lbl code" id="lang-code">PT</span></button>
        <button type="button" id="btn-theme" aria-label="Tema"><svg class="ico ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg><svg class="ico ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span class="lbl" id="theme-lbl"></span></button>
      </div>
    </nav>
    <main id="main"><div class="wrap"><!-- seções --></div></main>
  </div>
</div>
```
```css
html,body{height:100%;overflow:hidden;overscroll-behavior:none;margin:0}
#app{position:fixed;inset:0;display:flex;flex-direction:column}
header{flex-shrink:0;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px calc(12px + env(safe-area-inset-left));border-bottom:1px solid var(--line);background:var(--bg)}
#btn-menu{width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:none;border:1px solid var(--line);border-radius:10px;color:var(--accent);cursor:pointer;flex-shrink:0;padding:0}
.ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.body-row{flex:1;min-height:0;display:flex}
#nav{flex-shrink:0;width:78px;display:flex;flex-direction:column;gap:4px;padding:10px 6px calc(10px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left));border-right:1px solid var(--line);overflow-y:auto;background:var(--bg)}
#app.menu-off #nav{display:none}
#nav button{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;background:none;border:none;border-radius:10px;padding:9px 2px;font-size:.64rem;letter-spacing:.04em;color:var(--muted);cursor:pointer;line-height:1.15;text-align:center}
#nav button .ico{width:22px;height:22px}
#nav button:hover{color:var(--ink)}
#nav button.on{background:var(--bg3);color:var(--accent)}
#nav button:focus-visible,#btn-menu:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.nav-base{margin-top:auto;padding-top:8px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:4px}
.nav-base .code{font-weight:600;letter-spacing:.08em}
[data-theme="dark"] .ico-sun,:root:not([data-theme="dark"]) .ico-moon{display:none}
main{flex:1;min-width:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.wrap{max-width:720px;margin:0 auto;padding:18px 18px calc(48px + env(safe-area-inset-bottom))}
@media (min-width:900px){#nav{width:96px}#nav button{font-size:.7rem}}
@media (max-height:560px){#nav{width:56px;gap:2px;padding-top:6px}#nav button{padding:7px 2px}#nav button .lbl:not(.code){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
```
```js
// estado: { lang, theme, menu:true } salvo em localStorage (try/catch)
function applyMenu(){ app.classList.toggle('menu-off',!state.menu); btnMenu.setAttribute('aria-expanded',state.menu); }
function markNav(k){ document.querySelectorAll('#nav button[data-tela]').forEach(b=>{const on=b.dataset.tela===k;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');}); }
btnMenu.onclick=()=>{state.menu=!state.menu;save();applyMenu();};
btnLang.onclick=()=>{const L=['pt','en','es'];state.lang=L[(L.indexOf(state.lang)+1)%L.length];save();applyLang();}; // usar só os idiomas do app
btnTheme.onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';save();applyTheme();};
```
