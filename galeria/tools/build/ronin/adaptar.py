"""Ronin: menu lateral padrão, tema claro/escuro e interface PT/EN/ES (conteúdo do jogo segue em português).
Idempotente: python3 tools/build/ronin/adaptar.py apps/ronin.html"""
import sys,re
p=sys.argv[1]; s=open(p).read()
def rep(a,b):
    global s
    if b in s: return
    assert a in s, a[:60]; s=s.replace(a,b,1)
rep('<main id="main"><div class="env" id="view"></div></main>\n  <nav id="nav"></nav>',
    '<div class="corpo">\n  <nav id="nav"><div id="abas"></div><div class="nav-base trilho-base">'
    '<button type="button" class="tab base-b" data-act="lang" id="bLang"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span id="lLang">PT</span></button>'
    '<button type="button" class="tab base-b" data-act="tema" id="bTema"><svg viewBox="0 0 24 24" aria-hidden="true" id="iTema"></svg><span id="lTema">TEMA</span></button>'
    '</div></nav>\n  <main id="main"><div class="env" id="view"></div></main>\n  </div>')
CSS='''
/* menu:inicio — trilho lateral padrão do acervo */
.corpo{flex:1;min-height:0;display:flex}
.corpo>main{flex:1;min-width:0}
nav#nav{flex-direction:column!important;width:84px;flex-shrink:0;border-top:0!important;border-right:1px solid var(--linha);
  padding:10px 6px calc(10px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left))!important;overflow-y:auto;gap:2px}
#abas{display:flex;flex-direction:column;gap:2px}
nav#nav .tab{flex:none!important;width:100%;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 2px!important;border-radius:var(--raio)}
nav#nav .tab span{font-size:9.5px;letter-spacing:.14em;text-align:center}
nav#nav .tab.on{background:var(--tinta-3)}
.nav-base{display:flex;flex-direction:column;gap:2px;margin-top:6px;padding-top:6px;border-top:1px solid var(--linha)}
.nav-base .tab{min-height:50px!important}
body.sem-menu nav#nav{display:none!important}
.btn-menu{margin-right:2px}
.btn-menu svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round}
html[data-theme="light"]{--tinta:#efe6d2;--tinta-2:#e6dbc3;--tinta-3:#dccfb2;--papel:#231c13;--papel-fraco:#6b5d47;--linha:#c9b996;--selo:#a3302a;--selo-claro:#9b2a24;--ouro:#8a6a22}
html[data-theme="light"] header#cab{background:rgba(239,230,210,.94)}
html[data-theme="light"] nav#nav{background:rgba(232,222,199,.97)}
html[data-theme="light"] body::before{opacity:.8}
html[data-theme="light"] .cartao{background:linear-gradient(180deg,rgba(255,250,238,.6),rgba(230,219,195,.4))}
html[data-theme="light"] button.b.principal{color:var(--selo-claro);background:rgba(163,48,42,.08)}
html[data-theme="light"] .mesa{background:rgba(255,250,238,.5)}
html[data-theme="light"] textarea,html[data-theme="light"] input[type=text]{background:rgba(255,252,244,.8)}
html[data-theme="light"] .dado.yin{border-color:#191510}
/* menu:fim */
'''
s=re.sub(r'\n/\* menu:inicio[\s\S]*?/\* menu:fim \*/\n','',s)
if True:
    i=s.find('</style>'); s=s[:i]+CSS+s[i:]
# textos da interface
JS=r'''
/* i18n:inicio — interface (o texto do jogo segue em português, como no livro de regras) */
var LANGS=['pt','en','es'];
var TXT={
 pt:{jornada:'JORNADA',ficha:'FICHA',diario:'DIÁRIO',tema:'TEMA',escuro:'Tema escuro',claro:'Tema claro',menu:'Mostrar ou ocultar o menu',ajuda:'Ajuda desta tela',idioma:'Idioma',rep:'REPUTAÇÃO',comp:'COMPAIXÃO',det:'DETERMINAÇÃO',ferido:'FERIDO',aviso:''},
 en:{jornada:'JOURNEY',ficha:'SHEET',diario:'DIARY',tema:'THEME',escuro:'Dark theme',claro:'Light theme',menu:'Show or hide the menu',ajuda:'Help for this screen',idioma:'Language',rep:'REPUTATION',comp:'COMPASSION',det:'DETERMINATION',ferido:'WOUNDED',aviso:''},
 es:{jornada:'VIAJE',ficha:'FICHA',diario:'DIARIO',tema:'TEMA',escuro:'Tema oscuro',claro:'Tema claro',menu:'Mostrar u ocultar el menú',ajuda:'Ayuda de esta pantalla',idioma:'Idioma',rep:'REPUTACIÓN',comp:'COMPASIÓN',det:'DETERMINACIÓN',ferido:'HERIDO',aviso:''}
};
function lsG(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } }
function lsS(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
var LANG=(function(){ var q=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1]; var l=q||lsG('ronin.lang',(navigator.language||'pt').slice(0,2)); return LANGS.indexOf(l)<0?'pt':l; })();
function T(k){ return (TXT[LANG]||TXT.pt)[k]; }
function aplicaTema(t){ document.documentElement.setAttribute('data-theme',t); lsS('ronin.tema',t);
  var i=document.getElementById('iTema'), l=document.getElementById('lTema'), b=document.getElementById('bTema');
  if(i) i.innerHTML = t==='light' ? '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  if(l) l.textContent=T('tema'); if(b){ b.setAttribute('aria-label', t==='light'?T('escuro'):T('claro')); b.title=b.getAttribute('aria-label'); } }
function aplicaLang(){ document.documentElement.lang = LANG==='pt'?'pt-BR':LANG; var l=document.getElementById('lLang'); if(l) l.textContent=LANG.toUpperCase();
  var b=document.getElementById('bLang'); if(b){ b.setAttribute('aria-label',T('idioma')+': '+LANG.toUpperCase()); b.title=b.getAttribute('aria-label'); } aplicaTema(document.documentElement.getAttribute('data-theme')||'dark'); }
function aplicaMenu(on){ document.body.classList.toggle('sem-menu',!on); lsS('ronin.menu',on?'1':'0'); var b=document.getElementById('bMenu'); if(b) b.setAttribute('aria-expanded',on?'true':'false'); }
document.documentElement.setAttribute('data-theme', lsG('ronin.tema','dark'));
/* i18n:fim */
'''
rep("var CHAVE='ronin.save.v1';", JS+"var CHAVE='ronin.save.v1';")
# cabeçalho
rep("'<span class=\"at rep\">REPUTAÇÃO '","'<span class=\"at rep\">'+T('rep')+' '")
rep("'<span class=\"at comp\">COMPAIXÃO '","'<span class=\"at comp\">'+T('comp')+' '")
rep("'<span class=\"at det\">DETERMINAÇÃO '","'<span class=\"at det\">'+T('det')+' '")
rep("'<span class=\"tag-ferido\">FERIDO</span>'","'<span class=\"tag-ferido\">'+T('ferido')+'</span>'")
rep("'<div class=\"cab-l1\">'+\n      '<span class=\"marca\">",
    "'<div class=\"cab-l1\">'+\n      '<button class=\"btn-ico btn-menu\" id=\"bMenu\" data-act=\"menu\" aria-label=\"'+T('menu')+'\" aria-expanded=\"'+(document.body.classList.contains('sem-menu')?'false':'true')+'\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg></button>'+\n      '<span class=\"marca\">")
rep('data-act="ajuda" aria-label="Ajuda desta tela"','data-act="ajuda" aria-label="\'+T(\'ajuda\')+\'"')
# navegação
rep("var abas=[['jornada','JORNADA'],['ficha','FICHA'],['diario','DIÁRIO']];\n  $('#nav').innerHTML",
    "var abas=[['jornada',T('jornada')],['ficha',T('ficha')],['diario',T('diario')]];\n  $('#abas').innerHTML")
rep("'<button class=\"tab'+(UI.tela===a[0]?' on':'')+'\" data-act=\"tab\" data-t=\"'+a[0]+'\">'",
    "'<button type=\"button\" class=\"tab'+(UI.tela===a[0]?' on':'')+'\" data-act=\"tab\" data-t=\"'+a[0]+'\" data-tela=\"'+a[0]+'\"'+(UI.tela===a[0]?' aria-current=\"page\"':'')+'>'")
rep("if(act==='ajuda'){ abrirAjuda(); return; }",
    "if(act==='ajuda'){ abrirAjuda(); return; }\n  if(act==='menu'){ aplicaMenu(document.body.classList.contains('sem-menu')); return; }\n"
    "  if(act==='lang'){ LANG=LANGS[(LANGS.indexOf(LANG)+1)%LANGS.length]; lsS('ronin.lang',LANG); try{ var u=new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); }catch(e){ location.reload(); } return; }\n"
    "  if(act==='tema'){ aplicaTema(document.documentElement.getAttribute('data-theme')==='light'?'dark':'light'); return; }")
rep("/* ---------- início ---------- */","/* ---------- início ---------- */\naplicaMenu(lsG('ronin.menu','1')!=='0'); aplicaLang();")
rep("  else v.innerHTML=vistaDiario();\n","  else v.innerHTML=vistaDiario();\n  if(T('aviso')) v.insertAdjacentHTML('afterbegin','<p class=\"aviso\" lang=\"'+LANG+'\">'+T('aviso')+'</p>');\n")
open(p,'w').write(s)
