"""Microgames: shell e menu lateral padrão do acervo (Jogos, Placar, Ajustes; idioma e tema claro/escuro no trilho).
Idempotente: python3 tools/build/microgames/adaptar.py apps/microgames.html"""
import sys,re
p=sys.argv[1]; s=open(p).read()
s=re.sub(r'\n?<!-- mg-shell:inicio -->[\s\S]*?<!-- mg-shell:fim -->\n?','\n',s)
s=re.sub(r'\n/\* mg-shell:inicio[\s\S]*?/\* mg-shell:fim \*/\n','\n',s)
s=s.replace('user-scalable=no">','user-scalable=no, interactive-widget=resizes-content">')
s=s.replace('<div id="mg-shell"><header id="mg-head"></header><div class="mg-row"><nav id="mg-nav"></nav>\n<main id="app">','<main id="app">')
s=s.replace('</main>\n</div></div>','</main>')
assert '<main id="app">' in s
s=s.replace('<main id="app">','<div id="mg-shell"><header id="mg-head"></header><div class="mg-row"><nav id="mg-nav"></nav>\n<main id="app">',1)
i=s.find('</main>',s.find('<main id="app">')); s=s[:i]+'</main>\n</div></div>'+s[i+7:]
CSS='''
/* mg-shell:inicio — shell e menu lateral padrão do acervo */
#mg-shell{position:fixed;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column;z-index:1}
#mg-head{flex-shrink:0;display:flex;align-items:center;gap:12px;padding:max(8px,env(safe-area-inset-top)) 14px 8px calc(14px + env(safe-area-inset-left));
  background:var(--surface);border-bottom:2px solid var(--border)}
#mg-head h1{margin:0;font:900 19px/1 var(--font-display);letter-spacing:.02em;color:var(--accent)}
.mg-ico{width:40px;height:40px;border-radius:12px;border:2px solid var(--border);background:var(--surface-alt);color:var(--ink);
  display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.mg-ico svg,#mg-nav svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mg-row{flex:1;min-height:0;display:flex}
#mg-nav{flex-shrink:0;width:86px;display:flex;flex-direction:column;gap:4px;overflow-y:auto;background:var(--surface);border-right:2px solid var(--border);
  padding:10px 7px calc(10px + env(safe-area-inset-bottom)) calc(7px + env(safe-area-inset-left))}
#mg-nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:56px;width:100%;padding:7px 2px;
  border:0;border-radius:12px;background:transparent;color:var(--muted);font:700 10.5px/1.1 var(--font-ui);letter-spacing:.03em;cursor:pointer;text-align:center}
#mg-nav button:hover{color:var(--ink)}
#mg-nav button[aria-current="page"]{background:var(--accent);color:var(--accent-ink)}
#mg-nav button:focus-visible,.mg-ico:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.mg-base{display:flex;flex-direction:column;gap:4px;margin-top:6px;padding-top:6px;border-top:2px solid var(--border)}
body.mg-sem-menu #mg-nav{display:none}
#mg-shell #app{flex:1;min-width:0;min-height:0;height:auto;justify-content:flex-start;padding-top:20px}
#mg-shell #app::before,#mg-shell #app::after{content:"";flex:1 0 0;margin:-9px 0}
.utility .seg{display:none}
/* mg-shell:fim */
'''
i=s.find('</style>'); s=s[:i]+CSS+s[i:]
JS=r'''
/* mg-shell:inicio — menu lateral padrão do acervo */
var MG_TXT = {
  en: { games: 'Games', scores: 'Scores', settings: 'Settings', lang: 'Language', theme: 'Theme', light: 'Light theme', dark: 'Dark theme', menu: 'Show or hide the menu' },
  es: { games: 'Juegos', scores: 'Récords', settings: 'Ajustes', lang: 'Idioma', theme: 'Tema', light: 'Tema claro', dark: 'Tema oscuro', menu: 'Mostrar u ocultar el menú' },
  pt: { games: 'Jogos', scores: 'Placar', settings: 'Ajustes', lang: 'Idioma', theme: 'Tema', light: 'Tema claro', dark: 'Tema escuro', menu: 'Mostrar ou ocultar o menu' },
  it: { games: 'Giochi', scores: 'Record', settings: 'Opzioni', lang: 'Lingua', theme: 'Tema', light: 'Tema chiaro', dark: 'Tema scuro', menu: 'Mostra o nascondi il menu' },
  fr: { games: 'Jeux', scores: 'Scores', settings: 'Réglages', lang: 'Langue', theme: 'Thème', light: 'Thème clair', dark: 'Thème sombre', menu: 'Afficher ou masquer le menu' }
};
var MG_DARK = ['RETRO_GREEN', 'CYBERPUNK'], MG_LIGHT = ['AMBER', 'BW'];
var mgTela = 'menu';
function mgT(k) { return (MG_TXT[settings.lang] || MG_TXT.en)[k]; }
function mgSvg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
var MG_ICO = {
  menu: '<rect x="2" y="7" width="20" height="11" rx="3"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>',
  leaderboard: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  bars: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};
function mgMenuOn() { try { return localStorage.getItem('microgames_menu') !== '0'; } catch (e) { return true; } }
function mgSetMenu(on) { try { localStorage.setItem('microgames_menu', on ? '1' : '0'); } catch (e) {} document.body.classList.toggle('mg-sem-menu', !on); mgShell(); }
function mgShell() {
  var head = document.getElementById('mg-head'), nav = document.getElementById('mg-nav');
  var on = mgMenuOn(); document.body.classList.toggle('mg-sem-menu', !on);
  head.innerHTML = '<button type="button" class="mg-ico" id="mg-menu" aria-expanded="' + on + '" aria-label="' + mgT('menu') + '" title="' + mgT('menu') + '">' + mgSvg(MG_ICO.bars) + '</button><h1>Microgames</h1>';
  var escuro = MG_DARK.indexOf(settings.theme) >= 0;
  var itens = [['menu', mgT('games')], ['leaderboard', mgT('scores')], ['settings', mgT('settings')]];
  var cur = settings.lang.toUpperCase(), gx0 = document.querySelector('.gx-item');
  nav.innerHTML = itens.map(function (it) {
    return '<button type="button" data-tela="' + it[0] + '"' + (mgTela === it[0] ? ' aria-current="page"' : '') + '>' + mgSvg(MG_ICO[it[0]]) + '<span>' + it[1] + '</span></button>';
  }).join('') + '<div class="mg-base trilho-base">' +
    '<button type="button" class="mg-lang" aria-label="' + mgT('lang') + ': ' + cur + '" title="' + mgT('lang') + '">' + mgSvg(MG_ICO.lang) + '<span>' + cur + '</span></button>' +
    '<button type="button" class="mg-tema" aria-label="' + (escuro ? mgT('light') : mgT('dark')) + '" title="' + (escuro ? mgT('light') : mgT('dark')) + '">' + mgSvg(escuro ? MG_ICO.sun : MG_ICO.moon) + '<span>' + mgT('theme') + '</span></button></div>';
  var gx = gx0; if (gx && !nav.contains(gx)) nav.querySelector('.mg-base').appendChild(gx);
}
document.getElementById('mg-head').addEventListener('click', function (e) { if (e.target.closest('#mg-menu')) mgSetMenu(!mgMenuOn()); });
document.getElementById('mg-nav').addEventListener('click', function (e) {
  var b = e.target.closest('nav button[data-tela]');
  if (b && !b.classList.contains('gx-item')) { go(b.getAttribute('data-tela')); return; }
  if (e.target.closest('.mg-lang')) {
    var ids = LANGS.map(function (l) { return l.id; });
    settings.lang = ids[(ids.indexOf(settings.lang) + 1) % ids.length]; saveSettings(); go(mgTela === 'play' || mgTela === 'calibrate' ? 'menu' : mgTela); return;
  }
  if (e.target.closest('.mg-tema')) {
    var k = MG_DARK.indexOf(settings.theme) >= 0 ? 'microgames_light' : 'microgames_dark', alvo = null;
    try { alvo = localStorage.getItem(k); } catch (x) {}
    var lista = k === 'microgames_light' ? MG_LIGHT : MG_DARK;
    try { localStorage.setItem(k === 'microgames_light' ? 'microgames_dark' : 'microgames_light', settings.theme); } catch (x) {}
    settings.theme = lista.indexOf(alvo) >= 0 ? alvo : lista[lista.length - 1];
    saveSettings(); syncMusic(); go(mgTela === 'play' || mgTela === 'calibrate' ? mgTela === 'play' ? 'menu' : 'menu' : mgTela);
  }
});
var mgGo = go;
go = function (name) { mgTela = name; mgGo(name); mgShell(); app.scrollTop = 0; };
function mgFit() {
  var sh = document.getElementById('mg-shell'), vv = window.visualViewport;
  if (vv) { sh.style.top = vv.offsetTop + 'px'; sh.style.height = vv.height + 'px'; } else { sh.style.top = '0px'; sh.style.height = innerHeight + 'px'; }
}
window.addEventListener('load', mgFit); window.addEventListener('resize', mgFit); window.addEventListener('orientationchange', mgFit);
if (window.visualViewport) { visualViewport.addEventListener('resize', mgFit); visualViewport.addEventListener('scroll', mgFit); }
(function () { var t0 = Date.now(), iv = setInterval(function () { mgFit(); if (Date.now() - t0 > 5000) clearInterval(iv); }, 500); })();
mgFit();
/* mg-shell:fim */
'''
k="\ngo('menu');\n\n})();"
assert k in s; s=s.replace(k,'\n'+JS+k,1)
open(p,'w').write(s)
