#!/usr/bin/env python3
"""Gera apps/tuke.html (Tuke · Histórias do Fogo) a partir de fonte.html — o jogo original, com as duas jornadas
(O Fogo de Kuaray e Rumo ao Tataruçu).

Uso: python3 tools/build/tuke/build.py apps/tuke.html
Depois: tema.py → galeria.py (a tela Sobre é escrita no próprio app).

O que o build faz (remendos pequenos, cada um conferido por contagem):
- <head>: SEO completo (title, description, canonical, hreflang, Open Graph, JSON-LD), favicon e color-scheme;
  tira o Google Fonts (a Fredoka vem embutida pelo tema.py);
- trilho: botões com type/aria, item Buscar, rótulo do tema com o estado em vigor (Escuro/Claro), grupo .nav-base,
  rótulos que somem em paisagem, trilho que não rola;
- tela Buscar (lenda, regras, fases da jornada em vigor e glossário);
- ?lang= na URL escolhe o idioma;
- tela Sobre com ficha, "Como funciona" e o histórico da narrativa (sobre.json).
Ao mudar o jogo, trocar fonte.html e rodar de novo.
"""
import os, sys, json

AQUI = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(AQUI, "fonte.html"), encoding="utf-8").read()
SOBRE = json.load(open(os.path.join(AQUI, "sobre.json"), encoding="utf-8"))
URL = "https://www.galer.ia.br/tuke"

def troca(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

# ---------------- head ----------------
TITLE = "Tuke — histórias do fogo, jogo de plataforma guarani"
DESC = ("Tuke: jogo de plataforma inspirado na narrativa guarani da origem do fogo, em duas jornadas: "
        "O Fogo de Kuaray e Rumo ao Tataruçu. PT · EN · ES.")
OGD = ("Leve a brasa pela mata, pelo vento e pela chuva até a tekoa, ou suba a serra, desça o rio de canoa e "
       "atravesse a restinga até o Tataruçu. Um jogo de plataforma inspirado na narrativa guarani.")
assert len(TITLE) <= 60 and len(DESC) <= 155, (len(TITLE), len(DESC))
LD = {"@context": "https://schema.org", "@type": "VideoGame", "name": "Tuke",
      "alternateName": "Tuke · Histórias do Fogo", "url": URL,
      "description": "Jogo de plataforma em duas jornadas de três fases, inspirado na narrativa guarani da origem do "
                     "fogo: O Fogo de Kuaray (a mata, o vento e a chuva, até a tekoa) e Rumo ao Tataruçu (a serra, o "
                     "rio e a restinga, até a Ocaruçu, no Festival do Fogo Sagrado).",
      "genre": ["Plataforma", "Aventura"], "gamePlatform": "Web browser", "playMode": "SinglePlayer",
      "numberOfPlayers": {"@type": "QuantitativeValue", "minValue": 1, "maxValue": 1},
      "inLanguage": ["pt-BR", "en", "es"], "isAccessibleForFree": True,
      "isPartOf": {"@type": "WebSite", "name": "galer.ia.br", "url": "https://www.galer.ia.br/"}}
FAV = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient "
       "id='g' x1='0' y1='1' x2='0' y2='0'%3E%3Cstop offset='0' stop-color='%23ff5a1f'/%3E%3Cstop offset='1' "
       "stop-color='%23ffd25a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='32' height='32' rx='7' "
       "fill='%231b1428'/%3E%3Cpath fill='url(%23g)' d='M16 4c1.3 5.3 8 8 8 16a8 8 0 0 1-16 0c0-4 2.7-6.7 4-8 0 2.7 "
       "1.3 4 2.7 4 0-5.3-1.3-8 1.3-12z'/%3E%3C/svg%3E")
HEAD = f"""<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}?lang=pt">
<link rel="alternate" hreflang="en" href="{URL}?lang=en">
<link rel="alternate" hreflang="es" href="{URL}?lang=es">
<link rel="alternate" hreflang="x-default" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="Tuke — histórias do fogo">
<meta property="og:description" content="{OGD}">
<meta property="og:site_name" content="galer.ia.br">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Tuke — histórias do fogo">
<meta name="twitter:description" content="Leve a brasa até a tekoa ou até o Tataruçu antes que ela se apague.">
<script type="application/ld+json">
{json.dumps(LD, ensure_ascii=False, separators=(',', ':'))}
</script>
<meta name="theme-color" content="#1b1428">
<link rel="icon" type="image/svg+xml" href="{FAV}">
<meta name="color-scheme" content="light dark">"""
troca("""<title>Tuke · Histórias do Fogo</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap" rel="stylesheet">""", HEAD)

# ---------------- CSS ----------------
troca("nav{flex-shrink:0;width:78px;display:flex;flex-direction:column;gap:4px;overflow-y:auto;",
      "nav{flex-shrink:0;width:78px;display:flex;flex-direction:column;gap:4px;overflow:hidden;overscroll-behavior:contain;")
troca("nav button{border:0;background:transparent;border-radius:14px;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;color:var(--tx2)}",
      "nav button{border:0;background:transparent;border-radius:14px;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;color:var(--tx2);\n"
      "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;line-height:1.15;text-align:center}")
troca("main{flex:1;min-width:0;overflow-y:auto;position:relative}",
      """nav button:focus-visible,#bMenu:focus-visible,.btn:focus-visible,.chip:focus-visible,.s-hit:focus-visible{outline:2px solid var(--ac);outline-offset:-2px}
#langCode{font-weight:600;letter-spacing:.08em}
@media (min-width:900px){nav{width:96px}nav button{font-size:12px}}
@media (max-height:560px){nav{width:56px;gap:2px;padding-top:6px}nav button{padding:7px 2px}
  nav button span:not(#langCode){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}
main{flex:1;min-width:0;overflow-y:auto;position:relative;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.brand h1{margin:0;font:inherit}""")
troca("</style>", """.texto .ficha{font-size:12.5px;letter-spacing:1.5px;text-transform:uppercase;color:var(--ac);font-weight:600;margin:2px 0 10px}
.texto .lead{color:var(--tx);font-size:17.5px}
/* ---------- busca ---------- */
.search{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:0 12px;margin:0 0 12px}
.search svg{width:20px;height:20px;flex-shrink:0;color:var(--tx2)}
.search input{flex:1;min-width:0;background:none;border:none;outline:none;color:var(--tx);font-size:16px;padding:13px 0;font-family:inherit}
.search input::-webkit-search-decoration,.search input::-webkit-search-cancel-button{-webkit-appearance:none}
#qClear{background:none;border:none;color:var(--tx2);font-size:24px;line-height:1;padding:4px 2px}
.search-count{color:var(--tx2);font-size:13px;margin:0 2px 10px}
.search-results{display:flex;flex-direction:column;gap:8px}
.s-hit{display:block;width:100%;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:11px 14px;font-family:inherit}
.s-hit:hover{border-color:var(--ac)}
.s-kind{font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--ac);font-weight:600}
.s-title{font-weight:600;margin:2px 0;color:var(--tx)}
.s-snip{font-size:14px;color:var(--tx2);line-height:1.45}
.s-hit mark{background:rgba(255,122,47,.28);color:inherit;border-radius:3px;padding:0 1px}
.search-empty{color:var(--tx2);font-style:italic;text-align:center;padding:24px 0}
/* tema:inicio */
/* tema:fim */
</style>""")

# ---------------- HTML ----------------
troca('<button id="bMenu" aria-label="Menu" aria-expanded="true">',
      '<button type="button" id="bMenu" aria-label="Menu" aria-controls="nav" aria-expanded="true">')
troca('<span>Tuke</span><small data-i="sub"></small>', '<h1>Tuke</h1><small data-i="sub"></small>')
troca('<nav id="nav">', '<nav id="nav" aria-label="Seções">')
troca('<button data-tela="', '<button type="button" data-tela="', 4)
troca('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c1',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1')
troca('<span data-i="nav_play"></span></button>',
      '<span data-i="nav_play"></span></button>\n      <button type="button" data-tela="buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.2-4.2"/></svg><span data-i="nav_search"></span></button>')
troca('<div class="grupo">', '<div class="grupo nav-base">')
troca('<button id="bLang">', '<button type="button" id="bLang" aria-label="Idioma">')
troca('<button id="bTheme"><svg id="icoTheme" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></svg><span data-i="theme"></span></button>',
      '<button type="button" id="bTheme" aria-label="Tema"><svg id="icoTheme" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"></svg><span id="themeLbl"></span></button>')
troca('      <section class="tela" id="tela-lenda">', """      <section class="tela" id="tela-buscar"><div class="texto">
        <form class="search" role="search" onsubmit="return false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.2-4.2"/></svg>
          <input id="q" type="search" autocomplete="off" spellcheck="false" aria-label="Buscar">
          <button type="button" id="qClear" aria-label="Limpar" hidden>&times;</button>
        </form>
        <p id="qCount" class="search-count" aria-live="polite"></p>
        <div id="qRes" class="search-results"></div>
      </div></section>
      <section class="tela" id="tela-lenda">""")

# ---------------- textos ----------------
UI = {
 "pt": "nav_search:'Buscar',dark:'Escuro',light:'Claro',lang_lbl:'Idioma',theme_lbl:'Tema',q_ph:'Buscar nas histórias, nas regras, no glossário…',q_n:'{n} resultado(s)',q_none:'Nada encontrado.',k_legend:'Histórias',k_how:'Como jogar',k_about:'Sobre',k_stage:'Fase',k_gloss:'Glossário',",
 "en": "nav_search:'Search',dark:'Dark',light:'Light',lang_lbl:'Language',theme_lbl:'Theme',q_ph:'Search the stories, rules, glossary…',q_n:'{n} result(s)',q_none:'Nothing found.',k_legend:'Stories',k_how:'How to play',k_about:'About',k_stage:'Stage',k_gloss:'Glossary',",
 "es": "nav_search:'Buscar',dark:'Oscuro',light:'Claro',lang_lbl:'Idioma',theme_lbl:'Tema',q_ph:'Buscar en las historias, las reglas, el glosario…',q_n:'{n} resultado(s)',q_none:'No se encontró nada.',k_legend:'Historias',k_how:'Cómo jugar',k_about:'Acerca',k_stage:'Fase',k_gloss:'Glosario',",
}
for lg, ab in (("pt", "nav_about:'Sobre',"), ("en", "nav_about:'About',"), ("es", "nav_about:'Acerca',")):
    a = s.index(lg + ":{app_sub:")
    i = s.index(ab, a) + len(ab)
    s = s[:i] + UI[lg] + s[i:]

# Sobre: ficha + lead, Como funciona e histórico antes da nota
for lg, h1 in (("pt", "<h1>Sobre</h1><p>"), ("en", "<h1>About</h1><p>"), ("es", "<h1>Acerca</h1><p>")):
    a = s.index("sobre:`" + h1)
    nota = s.index('<p class="nota">', a)
    s = (s[:a] + "sobre:`" + h1[:-3] + '<p class="ficha">' + SOBRE["ficha"][lg] + '</p><p class="lead">'
         + s[a + len("sobre:`" + h1):nota] + SOBRE["como"][lg] + "\n" + SOBRE["historico"][lg] + "\n" + s[nota:])

# ---------------- JS ----------------
troca("let lang=pref('lang','pt'), theme=pref('theme','dark');if(!I18N[lang])lang='pt';",
      "let lang=pref('lang','pt'), theme=pref('theme','dark');if(!I18N[lang])lang='pt';\n"
      "try{const q=new URLSearchParams(location.search).get('lang');if(['pt','en','es'].includes(q))lang=q;}catch(e){}")
troca("function irTela(n){tela=n;document.querySelectorAll('nav button[data-tela]').forEach(b=>b.classList.toggle('on',b.dataset.tela===n));",
      "function irTela(n){if(!document.getElementById('tela-'+n))n='jogar';tela=n;document.querySelectorAll('nav button[data-tela]').forEach(b=>{const on=b.dataset.tela===n;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');});")
troca("if(n==='jogar')setTimeout(resize,20);$('#main').scrollTop=0;}",
      "if(n==='jogar')setTimeout(resize,20);$('#main').scrollTop=0;if(n==='buscar')setTimeout(()=>{try{$('#q').focus()}catch(e){}},30);}")
troca("$('#icoTheme').innerHTML=theme==='dark'?MOON:SUN;store.set('theme',theme);}",
      "$('#icoTheme').innerHTML=theme==='dark'?MOON:SUN;$('#themeLbl').textContent=t(theme==='dark'?'dark':'light');store.set('theme',theme);}")
troca("  store.set('lang',lang);if(G.ovRender)G.ovRender();}",
      """  $('#themeLbl').textContent=t(theme==='dark'?'dark':'light');$('#bLang').setAttribute('aria-label',t('lang_lbl'));$('#bTheme').setAttribute('aria-label',t('theme_lbl'));
  $('#q').placeholder=t('q_ph');$('#q').setAttribute('aria-label',t('nav_search'));
  INDEX=buildIndex();if(tela==='buscar')runSearch();
  store.set('lang',lang);if(G.ovRender)G.ovRender();}
/* ===================== busca ===================== */
let INDEX=[];
function splitPage(html,telaId,kind){const d=document.createElement('div');d.innerHTML=html;const out=[];let cur=null,sec=-1;
  for(const el of d.children){if(el.tagName==='H1'||el.tagName==='H2'){if(el.tagName==='H2')sec++;cur={tela:telaId,sec:el.tagName==='H1'?-1:sec,title:el.textContent,meta:kind,text:''};out.push(cur);}
    else if(cur)cur.text+=(cur.text?' ':'')+el.textContent;}
  return out.filter(o=>o.text||o.sec>=0);}
function buildIndex(){const P=PAGES[lang],ix=[];
  C.levels.forEach((l,i)=>ix.push({tela:'jogar',sec:-1,title:t(l.key),meta:t('name')+' · '+t('k_stage')+' '+(i+1),text:t(l.key+'g')+' '+t('e'+(i+1)+'t')+' '+t('e'+(i+1))}));
  ix.push(...splitPage(P.lenda,'lenda',t('k_legend')),...splitPage(P.como,'como',t('k_how')),...splitPage(P.sobre,'sobre',t('k_about')));
  const gs=(P.sobre.match(/<h2>/g)||[]).length-1;
  GLOSS.forEach(([w,d])=>ix.push({tela:'sobre',sec:gs,title:w,meta:t('k_gloss'),text:d[lang]}));
  return ix;}
const sNorm=s=>(s||'').toString().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
function searchIndex(q,limit){const terms=sNorm(q).split(/\\s+/).filter(Boolean);if(!terms.length)return [];const out=[];
  for(const it of INDEX){const ti=sNorm(it.title),m=sNorm(it.meta),x=sNorm(it.text);let sc=0,ok=true;
    for(const tm of terms){if(ti.includes(tm)){sc+=3;if(ti.startsWith(tm))sc+=2;}else if(m.includes(tm))sc+=2;else if(x.includes(tm))sc+=1;else{ok=false;break;}}
    if(ok)out.push({it,sc});}
  out.sort((a,b)=>b.sc-a.sc||sNorm(a.it.title).localeCompare(sNorm(b.it.title)));return out.slice(0,limit||40).map(o=>o.it);}
const sEsc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sMark(text,terms){let h=sEsc(text);for(const r of terms){if(!r)continue;
  h=h.replace(new RegExp('('+r.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&')+')','gi'),'<mark>$1</mark>');}return h;}
function sSnippet(text,terms,len=150){const low=sNorm(text);let pos=-1;for(const r of terms){const i=low.indexOf(r);if(i>=0&&(pos<0||i<pos))pos=i;}
  let s=text;if(pos>48)s='…'+text.slice(pos-32);if(s.length>len)s=s.slice(0,len).replace(/\\s+\\S*$/,'')+'…';return s;}
let qT;
function runSearch(){const qEl=$('#q'),qRes=$('#qRes'),qCnt=$('#qCount'),raw=qEl.value.trim(),terms=sNorm(raw).split(/\\s+/).filter(Boolean);
  $('#qClear').hidden=!raw;if(!raw){qRes.innerHTML='';qCnt.textContent='';return;}
  const hits=searchIndex(raw);qCnt.textContent=t('q_n').replace('{n}',hits.length);
  if(!hits.length){qRes.innerHTML='<p class="search-empty">'+sEsc(t('q_none'))+'</p>';qRes._hits=[];return;}
  qRes.innerHTML=hits.map((h,i)=>'<button type="button" class="s-hit" data-i="'+i+'"><span class="s-kind">'+sEsc(h.meta)+'</span><div class="s-title">'+sMark(h.title,terms)+'</div><div class="s-snip">'+sMark(sSnippet(h.text,terms),terms)+'</div></button>').join('');
  qRes._hits=hits;}
function openResult(h){irTela(h.tela);if(h.sec>=0)setTimeout(()=>{const hs=document.querySelectorAll('#tela-'+h.tela+' .texto h2');if(hs[h.sec])hs[h.sec].scrollIntoView({block:'start'});},40);}
$('#q').addEventListener('input',()=>{clearTimeout(qT);qT=setTimeout(runSearch,120);});
$('#q').addEventListener('keydown',e=>{if(e.key==='Escape'){$('#q').value='';runSearch();}if(e.key==='Enter'){e.preventDefault();const f=$('#qRes .s-hit');if(f)f.click();}});
$('#qClear').onclick=()=>{$('#q').value='';runSearch();$('#q').focus();};
$('#qRes').addEventListener('click',e=>{const b=e.target.closest('.s-hit');if(!b)return;openResult($('#qRes')._hits[+b.dataset.i]);});""")

# a primeira chamada de applyLang roda antes de G existir? (não: G é const declarado depois; applyLang usa G só via G.ovRender)
assert "fonts.googleapis" not in s

saida = sys.argv[1] if len(sys.argv) > 1 else "apps/tuke.html"
# preserva blocos injetados por outras ferramentas (tema/galeria são refeitos depois)
open(saida, "w", encoding="utf-8").write(s)
print("ok", saida, len(s))
