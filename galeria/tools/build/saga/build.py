#!/usr/bin/env python3
"""Gera apps/saga.html (A Saga do Herói) a partir de fonte.html — o jogo original, avulso e em tela cheia.

Uso: python3 tools/build/saga/build.py apps/saga.html
Depois: tema.py → galeria.py (a tela Sobre é escrita no próprio app).

O que o build faz:
- tira o <script> do jogo de fonte.html e aplica remendos pequenos (canvas dimensionado pelo #game, pausa fora da
  tela Jogar, teclado só na tela Jogar, idioma pelo trilho em vez do globo no canvas, títulos de SEO);
- envolve o jogo no shell padrão do galer.ia.br (header + trilho lateral + main, fitVh, tema claro/escuro, idioma
  EN/ES/PT no trilho) com as telas Jogar, Etapas, Como jogar e Sobre.
"""
import os, re, sys, json

AQUI = os.path.dirname(os.path.abspath(__file__))
fonte = open(os.path.join(AQUI, "fonte.html"), encoding="utf-8").read()
jogo = fonte[fonte.index("<script>") + 8: fonte.index("</script>")]

def troca(s, a, b, n=1):
    c = s.count(a)
    assert c == n, (c, a[:80])
    return s.replace(a, b)

# 1. canvas dimensionado pela área #game (dentro do <main>), não pela janela
i = jogo.index("const wrap=document.getElementById('wrap');")
j = jogo.index("fit();{let n=0;const iv=setInterval(()=>{fit();if(++n>10)clearInterval(iv);},500);}")
j += len("fit();{let n=0;const iv=setInterval(()=>{fit();if(++n>10)clearInterval(iv);},500);}")
jogo = jogo[:i] + """const wrap=document.getElementById('game');
let SC=1,DPR=1,T=0;
function fit(){
  const r=wrap.getBoundingClientRect();if(r.width<20||r.height<20)return;
  SC=Math.min(r.width/W,r.height/H);DPR=Math.min(window.devicePixelRatio||1,3);
  cv.style.width=Math.floor(W*SC)+'px';cv.style.height=Math.floor(H*SC)+'px';
  cv.width=Math.round(W*SC*DPR);cv.height=Math.round(H*SC*DPR);
}
addEventListener('resize',fit);addEventListener('orientationchange',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(wrap);
fit();{let n=0;const iv=setInterval(()=>{fit();if(++n>10)clearInterval(iv);},500);}""" + jogo[j:]

# 2. teclado só quando a tela Jogar está aberta (e nunca dentro de campos)
jogo = troca(jogo, "addEventListener('keydown',e=>{const k=keyName(e);if(!k)return;",
             "addEventListener('keydown',e=>{if(!sagaAtiva())return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const k=keyName(e);if(!k)return;")
# 3. pausa o laço (e a música) fora da tela Jogar
jogo = troca(jogo, "function frame(now){const dt=",
             "function frame(now){if(!sagaAtiva()){last=now;inp.tap=false;inp.kp={};requestAnimationFrame(frame);return;}const dt=")
# 4. idioma e tema ficam no trilho: sai o globo do canvas
jogo = troca(jogo, "muteBtn();langBtn();", "muteBtn();", 2)
jogo = troca(jogo, "hero(180,540,PH_GOLD,3);langBtn();", "hero(180,540,PH_GOLD,3);")
jogo = troca(jogo, "applyLang();SFX.tap();}", "applyLang();SFX.tap();if(window.shellLang)window.shellLang();}")
# 5. títulos da aba (SEO, ≤ 60 caracteres)
jogo = troca(jogo, """document.title={en:"The Hero's Saga",es:'La Saga del Héroe',pt:'A Saga do Herói'}[LANG];""",
             """document.title={en:"The Hero's Saga — the Hero's Journey as an arcade game",es:'La Saga del Héroe — el Viaje del Héroe en un arcade',pt:'A Saga do Herói — a Jornada do Herói em jogo arcade'}[LANG];""")
jogo = troca(jogo, "window.__saga=", "window.__saga=")  # gancho de teste mantido

UI = {
 "pt": {
  "name": "A Saga do Herói", "sub": "a Jornada do Herói em arcade",
  "nav_play": "Jogar", "nav_stages": "Etapas", "nav_how": "Como jogar", "nav_about": "Sobre",
  "dark": "Escuro", "light": "Claro", "lang": "Idioma", "theme": "Tema", "best": "Recorde", "playStage": "Jogar esta etapa",
  "stagesTitle": "As etapas da jornada",
  "introV": "Christopher Vogler resumiu o monomito de Campbell em 12 etapas, alinhadas aos três atos do roteiro de cinema. É o modelo mais usado hoje em filmes, séries e games.",
  "introC": "Joseph Campbell descreveu 17 etapas em O Herói de Mil Faces (1949), em três grandes atos: partida, iniciação e retorno. É o modelo original, mais longo e mais simbólico.",
  "como": """<h2>Como jogar</h2>
<p>Cada etapa da Jornada do Herói é um minigame. A mecânica de cada fase é o próprio conceito: na Recusa do Chamado os medos te empurram para trás; na Provação tudo parece perdido antes da virada; no Retorno a aldeia cinzenta do início ganha cor.</p>
<h3>Antes de começar</h3>
<ul><li><b>Estrutura:</b> no mapa da jornada (ou na tela Etapas), escolha <b>Vogler · 12</b> ou <b>Campbell · 17</b>. Cada estrutura guarda seu próprio progresso.</li>
<li><b>Progresso:</b> vencer uma etapa libera a próxima. Etapas já vencidas podem ser jogadas de novo para bater o recorde.</li></ul>
<h3>Controles</h3>
<ul><li><b>Toque:</b> arraste o dedo para mover o herói; toque para agir (pular, atender, agarrar).</li>
<li><b>Teclado:</b> setas para mover, espaço ou Enter para agir, <b>M</b> liga e desliga o som, <b>I</b> troca o idioma, <b>C</b> troca a estrutura no mapa e <b>Esc</b> volta ao mapa.</li>
<li>O <b>X</b> no canto da fase volta ao mapa; o alto-falante no mapa liga e desliga o som.</li></ul>
<h3>A cada etapa</h3>
<ol><li>Uma tela apresenta a etapa e explica o que fazer.</li><li>Você joga o minigame.</li><li>Se vencer, a tela <b>O que você viveu</b> liga o que você fez ao conceito da etapa.</li></ol>
<p class="nota">Progresso, recordes, idioma e tema ficam guardados só neste aparelho.</p>""",
  "sobre": """<h2>Sobre a obra</h2>
<p><b>A Saga do Herói</b> é um jogo arcade para aprender a Jornada do Herói jogando. Em vez de ler a lista de etapas, você vive cada uma delas num minigame cuja regra traduz a ideia: o chamado que pisca entre distrações, o mentor que ensina por repetição, a caverna onde a luz vai acabando, o resgate em que você não pode se mexer sozinho.</p>
<h3>Como funciona</h3>
<p>São duas estruturas: as 12 etapas de Christopher Vogler e as 17 de Joseph Campbell, cada uma com seu mapa circular, em que a linha do limiar separa o mundo comum do mundo especial. Cada etapa tem uma apresentação, o minigame e uma reflexão final. Os 29 minigames, a trilha sonora e os textos foram feitos para esta obra; os textos das etapas são paráfrases próprias das ideias dos autores.</p>
<h3>A Jornada do Herói</h3>
<p>O mitólogo americano Joseph Campbell (1904–1987) publicou <i>O Herói de Mil Faces</i> em 1949. Comparando mitos de muitas culturas, descreveu um padrão comum, que chamou de <b>monomito</b> (palavra tirada de <i>Finnegans Wake</i>, de James Joyce): o herói deixa o mundo conhecido, enfrenta provas num mundo especial e volta transformado, trazendo algo para os seus. Campbell organizou o percurso em três atos — partida, iniciação e retorno — e 17 etapas.</p>
<p>Em meados dos anos 1980, Christopher Vogler, analista de roteiros da Disney, resumiu o livro num memorando de sete páginas que circulou por Hollywood. Em 1992 ele o transformou no livro <i>A Jornada do Escritor</i>, com 12 etapas alinhadas à estrutura de três atos do cinema. <i>Star Wars</i>, de George Lucas, é o exemplo mais citado de história construída conscientemente sobre o modelo.</p>
<p>O monomito também tem críticos. Folcloristas apontam que ele força uma universalidade que as narrativas reais não têm, e leituras feministas o consideram centrado na experiência masculina — Maureen Murdock respondeu com <i>A Jornada da Heroína</i> (1990). Mesmo assim, segue como uma das ferramentas mais usadas para pensar e escrever histórias.</p>"""
 },
 "en": {
  "name": "The Hero's Saga", "sub": "the Hero's Journey as an arcade",
  "nav_play": "Play", "nav_stages": "Stages", "nav_how": "How to play", "nav_about": "About",
  "dark": "Dark", "light": "Light", "lang": "Language", "theme": "Theme", "best": "Best", "playStage": "Play this stage",
  "stagesTitle": "The stages of the journey",
  "introV": "Christopher Vogler condensed Campbell's monomyth into 12 stages aligned with the three acts of a screenplay. It is the model most used today in films, series and games.",
  "introC": "Joseph Campbell described 17 stages in The Hero with a Thousand Faces (1949), in three great acts: departure, initiation and return. It is the original model, longer and more symbolic.",
  "como": """<h2>How to play</h2>
<p>Each stage of the Hero's Journey is a minigame, and each mechanic is the concept itself: in the Refusal of the Call your fears push you back; in the Ordeal all seems lost before the turn; in the Return the gray village from the start comes back to color.</p>
<h3>Before you start</h3>
<ul><li><b>Structure:</b> on the journey map (or on the Stages screen), choose <b>Vogler · 12</b> or <b>Campbell · 17</b>. Each structure keeps its own progress.</li>
<li><b>Progress:</b> beating a stage unlocks the next one. Stages you have beaten can be replayed to beat your best score.</li></ul>
<h3>Controls</h3>
<ul><li><b>Touch:</b> drag your finger to move the hero; tap to act (jump, answer, grab).</li>
<li><b>Keyboard:</b> arrows to move, space or Enter to act, <b>M</b> toggles sound, <b>I</b> changes the language, <b>C</b> switches the structure on the map and <b>Esc</b> goes back to the map.</li>
<li>The <b>X</b> in the corner of a stage goes back to the map; the speaker on the map toggles sound.</li></ul>
<h3>At each stage</h3>
<ol><li>A screen introduces the stage and explains what to do.</li><li>You play the minigame.</li><li>If you win, the <b>What you lived</b> screen links what you did to the stage's concept.</li></ol>
<p class="nota">Progress, best scores, language and theme are kept only on this device.</p>""",
  "sobre": """<h2>About this work</h2>
<p><b>The Hero's Saga</b> is an arcade game for learning the Hero's Journey by playing it. Instead of reading a list of stages, you live each one in a minigame whose rule translates the idea: the call that blinks among distractions, the mentor who teaches by repetition, the cave where your light runs out, the rescue in which you cannot move on your own.</p>
<h3>How it works</h3>
<p>There are two structures: Christopher Vogler's 12 stages and Joseph Campbell's 17, each with its own circular map, where the threshold line separates the ordinary world from the special world. Each stage has an introduction, the minigame and a closing reflection. The 29 minigames, the sound and the texts were made for this work; the stage texts are original paraphrases of the authors' ideas.</p>
<h3>The Hero's Journey</h3>
<p>American mythologist Joseph Campbell (1904–1987) published <i>The Hero with a Thousand Faces</i> in 1949. Comparing myths from many cultures, he described a shared pattern he called the <b>monomyth</b> (a word taken from James Joyce's <i>Finnegans Wake</i>): the hero leaves the known world, faces trials in a special world and returns transformed, bringing something back to their people. Campbell arranged the path into three acts — departure, initiation and return — and 17 stages.</p>
<p>In the mid-1980s, Christopher Vogler, a story analyst at Disney, summed up the book in a seven-page memo that circulated around Hollywood. In 1992 he turned it into the book <i>The Writer's Journey</i>, with 12 stages aligned with the three-act structure of film. George Lucas's <i>Star Wars</i> is the most cited example of a story consciously built on the model.</p>
<p>The monomyth also has critics. Folklorists argue that it forces a universality real narratives do not have, and feminist readings see it as centered on male experience — Maureen Murdock answered with <i>The Heroine's Journey</i> (1990). Even so, it remains one of the most used tools for thinking about and writing stories.</p>"""
 },
 "es": {
  "name": "La Saga del Héroe", "sub": "el Viaje del Héroe en arcade",
  "nav_play": "Jugar", "nav_stages": "Etapas", "nav_how": "Cómo jugar", "nav_about": "Acerca",
  "dark": "Oscuro", "light": "Claro", "lang": "Idioma", "theme": "Tema", "best": "Récord", "playStage": "Jugar esta etapa",
  "stagesTitle": "Las etapas del viaje",
  "introV": "Christopher Vogler resumió el monomito de Campbell en 12 etapas, alineadas con los tres actos del guion de cine. Es el modelo más usado hoy en películas, series y videojuegos.",
  "introC": "Joseph Campbell describió 17 etapas en El héroe de las mil caras (1949), en tres grandes actos: partida, iniciación y regreso. Es el modelo original, más largo y más simbólico.",
  "como": """<h2>Cómo jugar</h2>
<p>Cada etapa del Viaje del Héroe es un minijuego, y cada mecánica es el propio concepto: en el Rechazo de la Llamada los miedos te empujan hacia atrás; en la Prueba Suprema todo parece perdido antes del giro; en el Regreso la aldea gris del principio recupera el color.</p>
<h3>Antes de empezar</h3>
<ul><li><b>Estructura:</b> en el mapa del viaje (o en la pantalla Etapas), elige <b>Vogler · 12</b> o <b>Campbell · 17</b>. Cada estructura guarda su propio progreso.</li>
<li><b>Progreso:</b> superar una etapa desbloquea la siguiente. Las etapas superadas se pueden volver a jugar para batir el récord.</li></ul>
<h3>Controles</h3>
<ul><li><b>Toque:</b> arrastra el dedo para mover al héroe; toca para actuar (saltar, atender, agarrar).</li>
<li><b>Teclado:</b> flechas para moverte, espacio o Enter para actuar, <b>M</b> activa o desactiva el sonido, <b>I</b> cambia el idioma, <b>C</b> cambia la estructura en el mapa y <b>Esc</b> vuelve al mapa.</li>
<li>La <b>X</b> en la esquina de la etapa vuelve al mapa; el altavoz del mapa activa o desactiva el sonido.</li></ul>
<h3>En cada etapa</h3>
<ol><li>Una pantalla presenta la etapa y explica qué hacer.</li><li>Juegas el minijuego.</li><li>Si ganas, la pantalla <b>Lo que viviste</b> une lo que hiciste con el concepto de la etapa.</li></ol>
<p class="nota">El progreso, los récords, el idioma y el tema se guardan solo en este dispositivo.</p>""",
  "sobre": """<h2>Acerca de la obra</h2>
<p><b>La Saga del Héroe</b> es un juego arcade para aprender el Viaje del Héroe jugándolo. En lugar de leer la lista de etapas, vives cada una en un minijuego cuya regla traduce la idea: la llamada que parpadea entre distracciones, el mentor que enseña por repetición, la cueva donde la luz se agota, el rescate en el que no puedes moverte solo.</p>
<h3>Cómo funciona</h3>
<p>Hay dos estructuras: las 12 etapas de Christopher Vogler y las 17 de Joseph Campbell, cada una con su mapa circular, donde la línea del umbral separa el mundo ordinario del mundo especial. Cada etapa tiene una presentación, el minijuego y una reflexión final. Los 29 minijuegos, el sonido y los textos se hicieron para esta obra; los textos de las etapas son paráfrasis propias de las ideas de los autores.</p>
<h3>El Viaje del Héroe</h3>
<p>El mitólogo estadounidense Joseph Campbell (1904–1987) publicó <i>El héroe de las mil caras</i> en 1949. Comparando mitos de muchas culturas, describió un patrón común al que llamó <b>monomito</b> (palabra tomada de <i>Finnegans Wake</i>, de James Joyce): el héroe deja el mundo conocido, enfrenta pruebas en un mundo especial y vuelve transformado, trayendo algo para los suyos. Campbell organizó el recorrido en tres actos —partida, iniciación y regreso— y 17 etapas.</p>
<p>A mediados de los años 1980, Christopher Vogler, analista de guiones de Disney, resumió el libro en un memorando de siete páginas que circuló por Hollywood. En 1992 lo convirtió en el libro <i>El viaje del escritor</i>, con 12 etapas alineadas con la estructura de tres actos del cine. <i>Star Wars</i>, de George Lucas, es el ejemplo más citado de historia construida a conciencia sobre el modelo.</p>
<p>El monomito también tiene críticos. Los folcloristas señalan que fuerza una universalidad que los relatos reales no tienen, y las lecturas feministas lo consideran centrado en la experiencia masculina —Maureen Murdock respondió con <i>El viaje de la heroína</i> (1990)—. Aun así, sigue siendo una de las herramientas más usadas para pensar y escribir historias.</p>"""
 }
}

TITLE = "A Saga do Herói — a Jornada do Herói em jogo arcade"
DESC = "Aprenda a Jornada do Herói jogando: 12 etapas de Vogler ou 17 de Campbell, cada uma um minigame arcade em que a mecânica é o conceito. PT · EN · ES."
assert len(TITLE) <= 60 and len(DESC) <= 155, (len(TITLE), len(DESC))
URL = "https://www.galer.ia.br/saga"
LD = {"@context": "https://schema.org", "@type": "VideoGame", "name": "A Saga do Herói",
      "alternateName": ["The Hero's Saga", "La Saga del Héroe"], "url": URL,
      "description": "Jogo arcade retrô para aprender a Jornada do Herói: as 12 etapas de Christopher Vogler ou as 17 de Joseph Campbell, cada uma um minigame cuja mecânica representa o conceito da etapa.",
      "genre": ["Arcade", "Educacional"], "about": {"@type": "Thing", "name": "Jornada do Herói (monomito)"},
      "gamePlatform": "Web browser", "playMode": "SinglePlayer", "inLanguage": ["pt-BR", "en", "es"],
      "isAccessibleForFree": True, "isPartOf": {"@type": "WebSite", "name": "galer.ia.br", "url": "https://www.galer.ia.br/"}}

ICO = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b0820'/%3E"
       "%3Cpath fill='%23ffd319' d='M16 4l3.2 7.6 8.2.7-6.2 5.4 1.9 8L16 21.4 8.9 25.7l1.9-8-6.2-5.4 8.2-.7z'/%3E%3Cpath fill='%23ff3ea5' d='M4 29h24v1H4z'/%3E%3C/svg%3E")

I = lambda d: ("<path d=\"" + d + "\"/>")
NAV = [("jogar", "nav_play", '<path d="M8 5v14l11-7z"/>'),
       ("etapas", "nav_stages", '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.6"/><circle cx="20" cy="12" r="1.6"/><circle cx="12" cy="20" r="1.6"/><circle cx="4" cy="12" r="1.6"/><path d="M3 12h18" stroke-dasharray="2 2"/>'),
       ("como", "nav_how", '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r=".6" fill="currentColor"/><circle cx="18" cy="13.8" r=".6" fill="currentColor"/>'),
       ("sobre", "nav_about", '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/>')]
navhtml = "\n".join(
    f'      <button type="button" data-tela="{k}"{" class=\"on\" aria-current=\"page\"" if k=="jogar" else ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{svg}</svg><span data-i="{lbl}">{UI["pt"][lbl]}</span></button>'
    for k, lbl, svg in NAV)

CSS = r"""
:root{--bg:#0b0820;--bg2:#120c2c;--panel:rgba(255,255,255,.06);--line:rgba(255,255,255,.12);
  --tx:#f4f0ff;--tx2:#b9b0d8;--ac:#ff3ea5;--ac2:#2de2e6;--ac3:#ffd319;--wash:rgba(255,62,165,.16)}
[data-theme=light]{--bg:#f6f2ff;--bg2:#ece4fb;--panel:rgba(40,20,90,.05);--line:rgba(40,20,90,.14);
  --tx:#1d1336;--tx2:#5b4f7a;--ac:#c3127a;--ac2:#0a8a90;--ac3:#a8740a;--wash:rgba(195,18,122,.1)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%;overflow:hidden;overscroll-behavior:none;margin:0}
body{background:var(--bg);color:var(--tx);font-family:'Chakra Petch',system-ui,sans-serif}
button{font-family:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
#app{position:fixed;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column}
header{flex-shrink:0;display:flex;align-items:center;gap:10px;
  padding:calc(6px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) 6px calc(8px + env(safe-area-inset-left));
  background:var(--bg2);border-bottom:1px solid var(--line)}
#bMenu{width:40px;height:40px;border:1px solid var(--line);background:transparent;border-radius:10px;display:grid;place-items:center;color:var(--ac);flex-shrink:0;padding:0}
#bMenu:hover{background:var(--panel)}
.brand{display:flex;align-items:center;gap:9px;min-width:0}
.brand h1{margin:0;font:400 13px/1.2 'Press Start 2P',monospace;color:var(--ac);letter-spacing:.02em;white-space:nowrap;text-shadow:0 0 10px color-mix(in srgb,var(--ac) 45%,transparent)}
.brand small{color:var(--tx2);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:520px){.brand small{display:none}}
.corpo{flex:1;min-height:0;display:flex}
nav{flex-shrink:0;width:78px;display:flex;flex-direction:column;gap:4px;overflow:hidden;overscroll-behavior:contain;
  padding:10px 6px calc(10px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left));
  background:var(--bg2);border-right:1px solid var(--line)}
nav.oculto{display:none}
nav button{border:0;background:transparent;border-radius:12px;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;color:var(--tx2);
  line-height:1.15;text-align:center;letter-spacing:.02em}
nav button svg{width:22px;height:22px;flex-shrink:0}
nav button:hover{background:var(--panel);color:var(--tx)}
nav button.on{background:var(--wash);color:var(--ac)}
nav button:focus-visible,#bMenu:focus-visible,.chip:focus-visible,.btn:focus-visible{outline:2px solid var(--ac);outline-offset:-2px}
#langCode{font-weight:600;letter-spacing:.08em}
.grupo{border-top:1px solid var(--line);margin-top:6px;padding-top:8px;display:flex;flex-direction:column;gap:4px}
@media (min-width:900px){nav{width:96px}nav button{font-size:12px}}
@media (max-height:560px){nav{width:56px;gap:2px;padding-top:6px}nav button{padding:7px 2px}
  nav button span:not(#langCode){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
main{flex:1;min-width:0;overflow-y:auto;position:relative;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.tela{display:none}
.tela.on{display:block}
#tela-jogar.on{height:100%}
#game{width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;
  background:radial-gradient(ellipse at center,#160d33 0%,#05030f 72%);touch-action:none;user-select:none;-webkit-user-select:none}
#c{display:block;touch-action:none;box-shadow:0 0 40px rgba(123,47,247,.35)}
.texto{max-width:740px;margin:0 auto;padding:20px 20px calc(48px + env(safe-area-inset-bottom));line-height:1.6;font-size:16.5px}
.texto h2{font:400 15px/1.5 'Press Start 2P',monospace;color:var(--ac);margin:8px 0 14px}
.texto h3{font-size:17px;margin:22px 0 6px;color:var(--ac2)}
.texto p{margin:10px 0}
.texto ul,.texto ol{padding-left:22px}
.texto li{margin:6px 0}
.texto .nota{color:var(--tx2);font-size:14.5px;border-top:1px solid var(--line);padding-top:12px;margin-top:22px}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 12px}
.chip{border:1px solid var(--line);background:var(--panel);border-radius:999px;padding:8px 14px;font-size:14px;font-weight:600}
.chip.on{border-color:var(--ac3);color:var(--ac3);background:color-mix(in srgb,var(--ac3) 14%,transparent)}
.intro{color:var(--tx2)}
.ato{font:400 11px/1.4 'Press Start 2P',monospace!important;letter-spacing:.06em;margin:24px 0 6px!important}
.a0{--cor:var(--ac2)}.a1{--cor:var(--ac)}.a2{--cor:var(--ac3)}
.ato{color:var(--cor)!important}
ol.etapas{list-style:none;padding:0;margin:0}
ol.etapas li{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
ol.etapas .num{flex-shrink:0;width:32px;height:32px;border-radius:50%;border:2px solid var(--cor);color:var(--cor);display:grid;place-items:center;
  font:400 10px 'Press Start 2P',monospace}
ol.etapas li.ok .num{background:var(--cor);color:var(--bg)}
ol.etapas h3{margin:3px 0 2px;font-size:16.5px;color:var(--tx)}
ol.etapas p{margin:2px 0 6px;color:var(--tx2);font-size:15px}
ol.etapas .rec{color:var(--ac3);font-size:13.5px;font-weight:600}
.btn{border:1px solid var(--cor,var(--ac));color:var(--cor,var(--ac));background:transparent;border-radius:10px;padding:6px 12px;font-size:13.5px;font-weight:600}
.btn:hover{background:var(--panel)}
"""

SHELL = r"""
{
const $=s=>document.querySelector(s);
const UI=__UI__;
const store={get(k,d){try{const v=localStorage.getItem('saga.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('saga.'+k,JSON.stringify(v));}catch(e){}}};
const U=k=>(UI[LANG]&&UI[LANG][k])||UI.en[k]||k;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
try{const q=new URLSearchParams(location.search).get('lang');if(LANGS.includes(q)){LANG=q;try{localStorage.setItem('sagaLang',q);}catch(e){}applyLang();}}catch(e){}

function fitVh(){const app=$('#app'),vv=window.visualViewport;const top=vv?vv.offsetTop:0,h=vv?vv.height:window.innerHeight;
  app.style.top=top+'px';app.style.height=h+'px';app.style.bottom='auto';}
['load','resize','orientationchange'].forEach(e=>window.addEventListener(e,fitVh));
if(window.visualViewport){visualViewport.addEventListener('resize',fitVh);visualViewport.addEventListener('scroll',fitVh);}
fitVh();{const iv=setInterval(fitVh,500);setTimeout(()=>clearInterval(iv),5000);}

const nav=$('#nav'),bMenu=$('#bMenu');
function setMenu(open){nav.classList.toggle('oculto',!open);bMenu.setAttribute('aria-expanded',open);store.set('menu',open);setTimeout(fit,30);}
bMenu.onclick=()=>setMenu(nav.classList.contains('oculto'));
setMenu(store.get('menu',true));

let tela='jogar';
window.sagaAtiva=()=>tela==='jogar'&&!document.hidden;
function irTela(n){if(!document.getElementById('tela-'+n))n='jogar';tela=n;
  document.querySelectorAll('nav button[data-tela]').forEach(b=>{const on=b.dataset.tela===n;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');});
  document.querySelectorAll('.tela').forEach(s=>s.classList.toggle('on',s.id==='tela-'+n));
  $('#main').scrollTop=0;
  if(n==='etapas')renderEtapas();
  if(n==='jogar'){setTimeout(fit,20);try{document.activeElement&&document.activeElement.blur();}catch(e){}}}
document.querySelectorAll('nav button[data-tela]').forEach(b=>b.addEventListener('click',()=>irTela(b.dataset.tela)));

const MOON='<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
let theme=store.get('theme','dark');
function applyTheme(){document.documentElement.dataset.theme=theme;$('#icoTheme').innerHTML=theme==='dark'?MOON:SUN;$('#themeLbl').textContent=U(theme);
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=theme==='dark'?'#120c2c':'#ece4fb';store.set('theme',theme);}
$('#bTheme').onclick=()=>{theme=theme==='dark'?'light':'dark';applyTheme();};
$('#bLang').onclick=()=>cycleLang();

function renderEtapas(){const N=list().length,pr=P(),camp=save.struct==='c';
  let h=`<h2>${esc(U('stagesTitle'))}</h2><div class="tabs" role="tablist">`+[['v','Vogler · 12'],['c','Campbell · 17']].map(([k,l])=>
    `<button type="button" class="chip${save.struct===k?' on':''}" role="tab" aria-selected="${save.struct===k}" data-struct="${k}">${l}</button>`).join('')+`</div>`;
  h+=`<p class="intro">${esc(U(camp?'introC':'introV'))}</p>`;
  let ato=-1;
  for(let i=0;i<N;i++){const s=st(i);
    if(s.act!==ato){if(ato>=0)h+='</ol>';ato=s.act;h+=`<h3 class="ato a${ato}">${esc(t('acts')[ato])}</h3><ol class="etapas a${ato}">`;}
    const open=i<=pr.unlocked;
    h+=`<li class="a${ato}${pr.best[i]?' ok':''}"><span class="num" aria-hidden="true">${i+1}</span><div><h3>${esc(s.name)}</h3><p>${esc(s.concept)}</p>`+
      (pr.best[i]?`<p class="rec">${esc(U('best'))}: ${pr.best[i]}</p>`:'')+
      (open?`<button type="button" class="btn" data-play="${i}">${esc(U('playStage'))}</button>`:'')+`</div></li>`;}
  h+='</ol>';$('#txEtapas').innerHTML=h;}
$('#txEtapas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.struct){if(save.struct!==b.dataset.struct){save.struct=b.dataset.struct;persist();sel=Math.min(P().unlocked,list().length-1);}renderEtapas();return;}
  if(b.dataset.play!==undefined){const i=+b.dataset.play;sel=i;irTela('jogar');startIntro(i);}});

window.shellLang=function(){
  $('#langCode').textContent=LANG.toUpperCase();
  document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=U(el.dataset.i);});
  $('#hTitle').textContent=U('name');
  $('#bLang').setAttribute('aria-label',U('lang'));$('#bTheme').setAttribute('aria-label',U('theme'));
  $('#txComo').innerHTML=U('como');$('#txSobre').innerHTML=U('sobre');
  if(tela==='etapas')renderEtapas();
  applyTheme();
};
window.shellLang();
}
"""

body = f"""<div id="app">
  <header>
    <button type="button" id="bMenu" aria-label="Menu" aria-controls="nav" aria-expanded="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </button>
    <div class="brand">
      <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffd319" d="M16 3l3.4 8 8.6.8-6.5 5.7 2 8.5L16 21.4 8.5 26l2-8.5L4 11.8l8.6-.8z"/></svg>
      <h1 id="hTitle">A Saga do Herói</h1><small data-i="sub">{UI["pt"]["sub"]}</small>
    </div>
  </header>
  <div class="corpo">
    <nav id="nav" aria-label="Seções">
{navhtml}
      <div class="grupo nav-base">
        <button type="button" id="bLang" aria-label="Idioma"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span id="langCode">EN</span></button>
        <button type="button" id="bTheme" aria-label="Tema"><svg id="icoTheme" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"></svg><span id="themeLbl"></span></button>
      </div>
    </nav>
    <main id="main">
      <section class="tela on" id="tela-jogar"><div id="game"><canvas id="c" aria-label="A Saga do Herói / The Hero's Saga / La Saga del Héroe"></canvas></div></section>
      <section class="tela" id="tela-etapas"><div class="texto" id="txEtapas"></div></section>
      <section class="tela" id="tela-como"><div class="texto" id="txComo"></div></section>
      <section class="tela" id="tela-sobre"><div class="texto" id="txSobre">{UI["pt"]["sobre"]}</div></section>
    </main>
  </div>
</div>
<noscript><p style="padding:20px;max-width:640px">A Saga do Herói é um jogo arcade para aprender a Jornada do Herói: as 12 etapas de Christopher Vogler ou as 17 de Joseph Campbell, cada uma um minigame. É preciso ativar o JavaScript para jogar.</p></noscript>"""

ld = json.dumps(LD, ensure_ascii=False, separators=(",", ":"))
html = f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}?lang=pt">
<link rel="alternate" hreflang="en" href="{URL}?lang=en">
<link rel="alternate" hreflang="es" href="{URL}?lang=es">
<link rel="alternate" hreflang="x-default" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="A Saga do Herói">
<meta property="og:description" content="Viva cada etapa da Jornada do Herói num minigame arcade: 12 etapas de Vogler ou 17 de Campbell, em que a mecânica é o conceito.">
<meta property="og:site_name" content="galer.ia.br">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="A Saga do Herói">
<meta name="twitter:description" content="Aprenda a Jornada do Herói jogando: cada etapa é um minigame arcade.">
<script type="application/ld+json">
{ld}
</script>
<meta name="theme-color" content="#120c2c">
<link rel="icon" type="image/svg+xml" href="{ICO}">
<meta name="color-scheme" content="light dark">
<style>{CSS}</style>
</head>
<body>
{body}
<script>
'use strict';
{jogo.strip()}
{SHELL.replace("__UI__", json.dumps(UI, ensure_ascii=False))}
</script>
</body>
</html>
"""
assert "googleapis" not in html and "http://" not in html.replace("http://www.w3.org", "")
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, "..", "..", "..", "apps", "saga.html")
open(out, "w", encoding="utf-8").write(html)
print(out, len(html.encode()))
