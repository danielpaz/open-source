"""Piqup no galer.ia.br: a partir de fonte.html (o app original, PT/EN) gera apps/piqup.html com
- espanhol: cada L('pt','en') ganha o terceiro argumento a partir de en.txt/es.txt (mesmo índice);
- shell e menu lateral padrão do acervo (Início + grupos de ferramentas; idioma e tema no trilho);
- canonical/og:url em https://www.galer.ia.br/piqup.
Uso: python3 tools/build/piqup/build.py apps/piqup.html"""
import sys,os,re
here=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(here,'fonte.html'),encoding='utf-8').read()
def carrega(n):
    d={}
    for ln in open(os.path.join(here,n),encoding='utf-8').read().split('\n'):
        if '|' in ln: k,v=ln.split('|',1); d[int(k)]=v
    return d
EN,ES=carrega('en.txt'),carrega('es.txt')
MAP={EN[k]:ES[k] for k in EN if k in ES}
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]; s=s.replace(a,b,n)

# ---------- espanhol ----------
STR=r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"|`(?:[^`\\]|\\.)*`"
falta=[]
def f(m):
    pt,en=m.group(1),m.group(2)
    if en not in MAP: falta.append(en); return m.group(0)
    return 'L('+pt+','+en+','+MAP[en]+')'
s=re.sub(r"\bL\(\s*("+STR+r")\s*,\s*("+STR+r")\s*\)",f,s)
assert not falta, falta[:5]
rep("let LANG=store.get(KEY.lang);\nif(LANG!=='pt'&&LANG!=='en')LANG='en';",
    "let LANG=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1]||store.get(KEY.lang)||(navigator.language||'pt').slice(0,2); if(!['pt','en','es'].includes(LANG))LANG='pt';")
rep("const L=(pt,en)=>LANG==='en'?en:pt;","const L=(pt,en,es)=>LANG==='en'?en:LANG==='es'?(es===undefined?en:es):pt;")
rep("const locale=()=>isEn()?'en-US':'pt-BR';","const locale=()=>LANG==='en'?'en-US':LANG==='es'?'es-ES':'pt-BR';")
rep("const langTag=()=>isEn()?'en':'pt-BR';","const langTag=()=>LANG==='en'?'en':LANG==='es'?'es':'pt-BR';")
rep("setMeta('og:locale',isEn()?'en_US':'pt_BR',true);","setMeta('og:locale',LANG==='en'?'en_US':LANG==='es'?'es_ES':'pt_BR',true);")
rep("const WORDS={\n","const WORDS={\n  es:'abeja abrigo acuerdo aguja aldea lechuga almuerzo amigo animal antena arena arroz arbol asunto avion aceite barrio balcon banana barco ruido patata bicho pelota bolsa bonito mariposa boton blanco brisa bruja cabana perro silla cuaderno caja calor camello camino campo canoa capa carta casa castillo cebolla cielo cine ciudad clavo cocina cohete collar cometa conejo copa cordero corona cuchara cuerda cueva dedo delfin diente disco ducha dulce escoba espejo estrella faro feria fiesta flor fresa fruta fuego gallina gato globo gorra grano guante hielo higo hoja hormiga huerto huevo isla jabon jardin jarra juego jugo lago lapiz leche leon libro limon llave lluvia lobo luna madera maleta mango manta manzana mapa mar martillo mesa miel molino mono montana mosca muelle naranja nido nieve nube oceano oso oveja pajaro pala paloma pan pantalon papel parque pasto pato peine perla pez piano piedra pino plato playa pluma puente puerta pulpo queso radio rana raton reloj rio roca rosa rueda sal salsa selva semilla silla sol sombra sopa taza techo tela tiburon tierra tigre tijera tomate torre trigo tren trueno uva vaca valle vela ventana verano vidrio viento violin volcan zapato zorro'.split(' '),\n")
# ---------- rotas, rolagem, endereço ----------
rep("const pageBase=()=>/^https?:$/.test(location.protocol)?location.origin+location.pathname:'';","const pageBase=()=>'https://www.galer.ia.br/piqup';")
rep("  main.replaceChildren(view);\n  markCurrent(name?'#/'+name:'#/');","  main.replaceChildren(view);\n  piqFiltro(name,qp);\n  markCurrent(name?'#/'+name:'#/');\n  piqTrilho(name,qp);")
rep("  window.scrollTo(0,0);\n}","  var rolo=$('rolo'); if(rolo) rolo.scrollTop=0;\n}")
rep("    LANG=isEn()?'pt':'en';store.set(KEY.lang,LANG);","    LANG=LANG==='pt'?'en':LANG==='en'?'es':'pt';store.set(KEY.lang,LANG);")
# ---------- trilho ----------
TRILHO=r'''
/* trilho:galeria — menu lateral padrão do acervo galer.ia.br */
const RAIL_ICO={
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  jogos:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>',
  numeros:'<path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  sorteios:'<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  dados:'<path d="M5 6h14M5 12h14M5 18h9"/>',
  aprender:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  lang:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  bars:'<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const railSvg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+RAIL_ICO[k]+'</svg>';
const RAIL=()=>[
  ['home',L('Início','Home','Inicio')],
  ['jogos',L('Jogos','Games','Juegos')],
  ['numeros',L('Números','Numbers','Números')],
  ['sorteios',L('Sorteios','Draws','Sorteos')],
  ['dados',L('Textos','Text','Textos')],
  ['aprender',L('Aprender','Learn','Aprender')]
];
let railAtual='home';
const escuro=()=>THEME==='dark'||(THEME==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
function piqRail(){
  const nav=$('rail'),gx=nav.querySelector('.gx-item');
  nav.setAttribute('aria-label',L('Ferramentas','Tools','Herramientas'));
  nav.innerHTML=RAIL().map(([id,rot])=>'<button type="button" data-tela="'+id+'"'+(railAtual===id?' aria-current="page"':'')+'>'+railSvg(id)+'<span>'+rot+'</span></button>').join('')+
    '<div class="rail-base trilho-base"><button type="button" class="rail-lang" aria-label="'+L('Idioma','Language','Idioma')+': '+LANG.toUpperCase()+'">'+railSvg('lang')+'<span>'+LANG.toUpperCase()+'</span></button>'+
    '<button type="button" class="rail-tema" aria-label="'+(escuro()?L('Tema claro','Light theme','Tema claro'):L('Tema escuro','Dark theme','Tema oscuro'))+'">'+railSvg(escuro()?'sun':'moon')+'<span>'+L('Tema','Theme','Tema')+'</span></button></div>';
  if(gx) nav.querySelector('.rail-base').append(gx);
  const bm=$('bMenu'); if(bm){ bm.setAttribute('aria-label',L('Mostrar ou ocultar o menu','Show or hide the menu','Mostrar u ocultar el menú')); bm.title=bm.getAttribute('aria-label'); }
}
function piqTrilho(name,qp){
  const g=qp&&qp.get('g');
  railAtual=!name?(g||'home'):(learnPages().some(p=>p.id===name)?'aprender':(byId[name]?byId[name].group:'home'));
  piqRail();
}
function piqFiltro(name,qp){
  const g=!name&&qp&&qp.get('g'); if(!g) return;
  const ordem=['jogos','numeros','sorteios','dados','aprender'],i=ordem.indexOf(g); if(i<0) return;
  const w=main.querySelector('.wrap'); if(!w) return;
  w.querySelectorAll(':scope>.hero,:scope>.shortcuts').forEach(e=>e.hidden=true);
  w.querySelectorAll(':scope>section').forEach((sec,k)=>{ sec.hidden=k!==i; });
}
function piqMenu(on){ document.body.classList.toggle('sem-menu',!on); store.set('piqup.menu',on?'1':'0'); const b=$('bMenu'); if(b) b.setAttribute('aria-expanded',String(on)); }
function piqWire(){
  $('rail').addEventListener('click',e=>{
    const b=e.target.closest('nav button[data-tela]');
    if(b&&!b.classList.contains('gx-item')){ const id=b.getAttribute('data-tela'); location.hash=id==='home'?'#/':'#/?g='+id; return; }
    if(e.target.closest('.rail-lang')){ e.stopPropagation(); $('langbtn').click(); return; }
    if(e.target.closest('.rail-tema')){ e.stopPropagation(); THEME=escuro()?'light':'dark'; store.set(KEY.theme,THEME); applyTheme(); buildTheme(); piqRail(); }
  });
  $('bMenu').addEventListener('click',()=>piqMenu(document.body.classList.contains('sem-menu')));
  piqMenu(store.get('piqup.menu')!=='0');
  const app=$('app'),fit=()=>{const v=window.visualViewport; app.style.top=(v?v.offsetTop:0)+'px'; app.style.height=(v?v.height:innerHeight)+'px';};
  addEventListener('load',fit);addEventListener('resize',fit);addEventListener('orientationchange',fit);
  if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit);}
  const t0=Date.now(),iv=setInterval(()=>{fit();if(Date.now()-t0>5000)clearInterval(iv);},500);fit();
}
'''
rep("addManifest();\nrebuildTools();applyTheme();applyStatic();buildNav();buildTheme();wireChrome();",
    TRILHO+"\naddManifest();\nrebuildTools();applyTheme();applyStatic();buildNav();buildTheme();wireChrome();piqWire();")
# ---------- HTML ----------
rep('<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">')
rep('<header class="site">','<div id="app">\n<header class="site">')
rep('  <div class="wrap bar">\n    <a class="logo"','  <div class="wrap bar">\n    <button class="iconbtn bmenu" id="bMenu" type="button" aria-expanded="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>\n    <a class="logo"')
rep('</header>\n<main id="main"','</header>\n<div class="corpo">\n<nav id="rail" aria-label="Ferramentas"></nav>\n<div id="rolo">\n<main id="main"')
i=s.find('</main>'); s=s[:i+7]+s[i+7:]
rep('</main>\n','</main>\n<!--rolo-fim-->\n')
# o rodapé vai para dentro da área rolável, logo depois do main
m=re.search(r'\n<footer>[\s\S]*?</footer>',s); foot=m.group(0); s=s.replace(foot,'',1)
rep('<!--rolo-fim-->\n',foot.strip()+'\n</div>\n</div>\n</div>\n')
CSS='''
/* trilho:galeria — shell do acervo: o documento não rola, só a área #rolo */
html,body{height:100%;overflow:hidden;overscroll-behavior:none}
#app{position:fixed;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column}
#app>header.site{flex-shrink:0;position:static;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
#app .bar{flex-wrap:nowrap;gap:10px}
#app .bar .tools{order:0;flex-basis:auto;margin-left:auto;justify-content:flex-end}
#navtoggle,#navbar,#langbtn,#themeseg{display:none!important}
.bmenu{padding:7px 9px}
.corpo{flex:1;min-height:0;display:flex}
#rail{flex-shrink:0;width:86px;display:flex;flex-direction:column;gap:2px;overflow-y:auto;background:var(--surface);border-right:1px solid var(--line);
  padding:10px 6px calc(10px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left))}
#rail button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;min-height:56px;padding:8px 2px;border:0;border-radius:12px;
  background:transparent;color:var(--muted);font:600 11px/1.15 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center;cursor:pointer}
#rail button:hover{color:var(--fg);background:var(--panel)}
#rail button[aria-current="page"]{background:var(--accent);color:var(--on-accent)}
#rail button:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
#rail svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.rail-base{display:flex;flex-direction:column;gap:2px;margin-top:6px;padding-top:6px;border-top:1px solid var(--line)}
body.sem-menu #rail{display:none}
#rolo{flex:1;min-width:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
@media(max-width:560px){#app .bar .tools .iconbtn>span:not(.ic){display:none}#app .logo{font-size:1.15rem}}
'''
i=s.find('</style>'); s=s[:i]+CSS+s[i:]
# SEO estático
rep('<meta name="robots"','<link rel="canonical" href="https://www.galer.ia.br/piqup">\n<link rel="alternate" hreflang="pt-BR" href="https://www.galer.ia.br/piqup?lang=pt">\n<link rel="alternate" hreflang="en" href="https://www.galer.ia.br/piqup?lang=en">\n<link rel="alternate" hreflang="es" href="https://www.galer.ia.br/piqup?lang=es">\n<link rel="alternate" hreflang="x-default" href="https://www.galer.ia.br/piqup">\n<meta property="og:url" content="https://www.galer.ia.br/piqup">\n<meta name="robots"')
open(sys.argv[1],'w',encoding='utf-8').write(s)
print('ok',len(s))
