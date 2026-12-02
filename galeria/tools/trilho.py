#!/usr/bin/env python3
"""Adapta um app antigo ao menu padrão do acervo (trilho lateral), sem reescrevê-lo.

Injeta antes do bloco da galeria (ou antes de </body>) o bloco <!-- trilho:inicio -->…<!-- trilho:fim -->,
que em tempo de execução:
  - põe o documento no shell padrão (html/body sem rolagem, coluna fixa com header + linha de corpo, só o main rola,
    fitVh com visualViewport);
  - move o <nav> original para um trilho lateral (aside#trilho), marca cada item com data-tela (e remarca se o app
    redesenhar o menu) e acrescenta, logo abaixo do último item, o grupo com idioma e tema do próprio app;
  - cria o botão de 3 linhas no header (ou um header mínimo, se o app não tiver) e lembra o estado em localStorage;
  - redireciona window.scrollTo para o main.
Os controles originais são movidos, não recriados, então os listeners do app continuam valendo.
Configuração por app em tools/trilhos.json:
  {"<arquivo sem .html>": {"nav": "seletor", "main": "seletor", "header": "seletor|null", "lang": "seletor|null",
   "theme": "seletor|null", "item": "atributo de onde vem o data-tela (opcional)", "titulo": "texto do header criado"}}
Uso: python3 tools/trilho.py apps/<app>.html [...]
"""
import json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
INI, FIM = "<!-- trilho:inicio -->", "<!-- trilho:fim -->"

CSS = r"""
html,body{height:100%!important;overflow:hidden!important;overscroll-behavior:none}
body{padding-bottom:0!important;min-height:0!important}
.trilho-col{position:fixed!important;top:0;left:0;right:0;bottom:0;display:flex!important;flex-direction:column!important;max-width:none!important;margin:0!important;padding:0!important;width:auto!important}
.trilho-col>header,.trilho-col>.trilho-hdr{flex-shrink:0;position:static!important}
.trilho-hdr{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px calc(10px + env(safe-area-inset-left));border-bottom:1px solid color-mix(in srgb,currentColor 14%,transparent)}
.trilho-hdr b{font-size:1.05rem;letter-spacing:.04em}
#trilho-menu{appearance:none;flex-shrink:0;width:38px;height:38px;display:grid;place-items:center;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:transparent;color:inherit;cursor:pointer;padding:0;margin-right:4px}
#trilho-menu svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}
.trilho-row{flex:1;min-height:0;display:flex}
#trilho{flex-shrink:0;width:80px;display:flex;flex-direction:column;gap:4px;padding:10px 6px calc(10px + env(safe-area-inset-bottom)) calc(6px + env(safe-area-inset-left));border-right:1px solid color-mix(in srgb,currentColor 14%,transparent);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
#trilho::-webkit-scrollbar{display:none}
.trilho-off #trilho{display:none!important}
#trilho nav{position:static!important;inset:auto!important;transform:none!important;display:flex!important;flex-direction:column!important;gap:4px!important;width:100%!important;height:auto!important;min-height:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;grid-template-columns:none!important;overflow:visible!important;z-index:auto!important}
#trilho nav>*:not(button):not(a){display:contents!important}
#trilho nav button,#trilho nav a,.trilho-base>button,.trilho-base>a{flex:0 0 auto!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;padding:9px 2px!important;margin:0!important;border:0!important;border-radius:10px!important;font-size:11px!important;line-height:1.15!important;text-align:center!important;white-space:normal!important;box-shadow:none!important;text-decoration:none}
#trilho nav button,#trilho nav a{background:transparent;color:inherit}
#trilho nav button svg,.trilho-base svg{width:22px;height:22px;flex-shrink:0}
#trilho nav :is(button,a):is(.on,.active,.ativo,.ativa,.is-active,.sel,[aria-current],[aria-selected="true"]){background:color-mix(in srgb,currentColor 9%,transparent)}
.trilho-base{margin-top:6px;padding-top:8px;border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);display:flex;flex-direction:column;gap:4px}
.trilho-base>*{color:inherit;position:static!important;inset:auto!important;transform:none!important;box-shadow:none!important;width:100%!important;height:auto!important}
.trilho-base>button,.trilho-base>a{background:transparent!important;color:inherit!important}
.trilho-base>.gx-item.trilho-sem-rot::after{content:"galer.ia";font-size:11px}
.trilho-lang::before{content:"";width:21px;height:21px;background:currentColor;-webkit-mask:var(--trilho-globo) center/contain no-repeat;mask:var(--trilho-globo) center/contain no-repeat}
.trilho-lang{font-weight:700!important;letter-spacing:.08em}
.trilho-tema.trilho-sem-rot::after{content:var(--trilho-tema-rot,"Tema");font-size:11px;font-weight:400;letter-spacing:0}
html[lang^="en"] .trilho-tema.trilho-sem-rot::after{content:"Theme"}
html[lang^="es"] .trilho-tema.trilho-sem-rot::after{content:"Tema"}
.trilho-main{flex:1!important;min-width:0!important;min-height:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;height:auto!important;max-height:none!important;position:relative}
@media (max-height:560px){#trilho{width:58px;gap:2px}#trilho nav :is(button,a)>span:not(.trilho-keep){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.trilho-tema::after{display:none}}
:root{--trilho-globo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.6'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18'/%3E%3C/svg%3E")}
"""

JS = r"""
(function(){
var C=__CFG__;
function q(s){try{return s?document.querySelector(s):null}catch(e){return null}}
var nav=q(C.nav), main=q(C.main), hdr=q(C.header);
if(!main&&C.wrap){ var ws=document.querySelectorAll(C.wrap); if(ws.length){ main=document.createElement('main'); ws[0].parentNode.insertBefore(main,ws[0]); for(var w=0;w<ws.length;w++) main.appendChild(ws[w]); } }
if(!nav||!main) return;
var col;
var par=main.parentNode;
if(par===document.body){
  col=document.createElement('div'); col.id='trilho-app';
  document.body.insertBefore(col,(hdr&&hdr.parentNode===document.body&&hdr.compareDocumentPosition(main)&4)?hdr:main);
  if(hdr&&hdr.parentNode===document.body) col.appendChild(hdr);
}else{ col=par; if(hdr&&hdr.parentNode!==col) col.insertBefore(hdr,main); }
col.classList.add('trilho-col');
if(!hdr){ hdr=document.createElement('div'); hdr.className='trilho-hdr'; var b=document.createElement('b'); b.textContent=C.titulo||document.title.split(/[—|·-]/)[0].trim(); hdr.appendChild(b); col.insertBefore(hdr,col.firstChild); }
var row=document.createElement('div'); row.className='trilho-row';
var rail=document.createElement('aside'); rail.id='trilho';
if(main.parentNode!==col) col.appendChild(main);
col.insertBefore(row,main); row.appendChild(rail); row.appendChild(main); rail.appendChild(nav);
main.classList.add('trilho-main');
var base=document.createElement('div'); base.className='trilho-base'; rail.appendChild(base);
var lg=q(C.lang), th=q(C.theme);
if(C.hide){ try{ var hs=document.querySelectorAll(C.hide); for(var h=0;h<hs.length;h++){ var hp=hs[h].parentNode; hs[h].style.display='none'; if(hp&&hp!==document.body&&![].some.call(hp.children,function(x){return x.style.display!=='none'})) hp.style.display='none'; } }catch(e){} }
if(lg){ base.appendChild(lg); lg.classList.add('trilho-lang'); }
else if(C.langSelect){ var sel=q(C.langSelect); if(sel){ var lb3=document.createElement('button'); lb3.type='button'; lb3.className='trilho-lang'; base.appendChild(lb3); sel.style.display='none';
  var upd3=function(){ lb3.textContent=String(sel.value||'').slice(0,2).toUpperCase(); lb3.setAttribute('aria-label',lb3.textContent); };
  lb3.addEventListener('click',function(){ var i=sel.selectedIndex; sel.selectedIndex=(i+1)%sel.options.length; sel.dispatchEvent(new Event('input',{bubbles:true})); sel.dispatchEvent(new Event('change',{bubbles:true})); setTimeout(upd3,30); });
  upd3(); sel.addEventListener('change',function(){ setTimeout(upd3,0); }); } }
else if(C.langJs){ var lb2=document.createElement('button'); lb2.type='button'; lb2.className='trilho-lang'; base.appendChild(lb2);
  var upd2=function(){ lb2.textContent=(document.documentElement.lang||'pt').slice(0,2).toUpperCase(); lb2.setAttribute('aria-label',lb2.textContent); };
  lb2.addEventListener('click',function(){ try{ (new Function(C.langJs))(); }catch(e){} setTimeout(upd2,30); });
  upd2(); try{ new MutationObserver(upd2).observe(document.documentElement,{attributes:true,attributeFilter:['lang']}); }catch(e){} }
else if(C.langOpts){ var lb=document.createElement('button'); lb.type='button'; lb.className='trilho-lang'; base.appendChild(lb);
  var cod=function(t){ t=(t||'').trim().toLowerCase(); return t.slice(0,2)==='po'?'pt':t.slice(0,2); };
  var upd=function(){ lb.textContent=(document.documentElement.lang||'pt').slice(0,2).toUpperCase(); lb.setAttribute('aria-label',lb.textContent); };
  lb.addEventListener('click',function(){ var os=[].slice.call(document.querySelectorAll(C.langOpts)); if(!os.length) return;
    var l=(document.documentElement.lang||'pt').slice(0,2), i=os.findIndex(function(o){ return (o.dataset.lang||o.dataset.l||o.dataset.olang||cod(o.textContent))===l; });
    var nx=os[(i+1)%os.length]; nx.click(); setTimeout(upd,30); });
  upd(); try{ new MutationObserver(upd).observe(document.documentElement,{attributes:true,attributeFilter:['lang']}); }catch(e){} }
if(th){ base.appendChild(th); th.classList.add('trilho-tema'); if(th.textContent.trim().length<=2) th.classList.add('trilho-sem-rot'); }
else if(C.themeJs){ var tb2=document.createElement('button'); tb2.type='button'; tb2.className='trilho-tema'; tb2.textContent='◐'; tb2.classList.add('trilho-sem-rot'); base.appendChild(tb2);
  tb2.addEventListener('click',function(){ try{ (new Function(C.themeJs))(); }catch(e){} }); }
else if(C.themeOpts){ var tb=document.createElement('button'); tb.type='button'; tb.className='trilho-tema'; tb.textContent='◐'; tb.classList.add('trilho-sem-rot'); base.appendChild(tb);
  tb.addEventListener('click',function(){ var os=[].slice.call(document.querySelectorAll(C.themeOpts)); if(!os.length) return;
    var i=os.findIndex(function(o){ return o.classList.contains('on')||o.classList.contains('sel')||o.classList.contains('active')||o.getAttribute('aria-pressed')==='true'||o.getAttribute('aria-checked')==='true'; });
    os[(i+1)%os.length].click(); }); }
function marca(){ var bs=nav.querySelectorAll('button,a'); for(var i=0;i<bs.length;i++){ var b=bs[i]; if(b.classList.contains('gx-item')) continue; if(!b.hasAttribute('data-tela')) b.setAttribute('data-tela',(C.item&&b.getAttribute(C.item))||('item'+i)); if(b.tagName==='BUTTON'&&!b.getAttribute('type')) b.type='button'; } }
marca(); try{ new MutationObserver(marca).observe(nav,{childList:true,subtree:true}); }catch(e){}
var mb=document.createElement('button'); mb.type='button'; mb.id='trilho-menu'; mb.setAttribute('aria-controls','trilho');
mb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
hdr.insertBefore(mb,hdr.firstChild);
var K=(C.key||'app')+'.menu', on=true; try{ on=localStorage.getItem(K)!=='0'; }catch(e){}
function ap(){ col.classList.toggle('trilho-off',!on); mb.setAttribute('aria-expanded',String(on)); mb.setAttribute('aria-label',(document.documentElement.lang||'pt').slice(0,2)==='en'?'Menu':(document.documentElement.lang||'').slice(0,2)==='es'?'Menú':'Menu'); try{ dispatchEvent(new Event('resize')); }catch(e){} }
ap(); mb.addEventListener('click',function(){ on=!on; try{ localStorage.setItem(K,on?'1':'0'); }catch(e){} ap(); });
var st=window.scrollTo; window.scrollTo=function(a,b){ var y=(a&&typeof a==='object')?(a.top||0):(b||0); main.scrollTop=y; };
function fitVh(){ var vv=window.visualViewport; col.style.top=(vv?vv.offsetTop:0)+'px'; col.style.height=(vv?vv.height:innerHeight)+'px'; col.style.bottom='auto'; }
['load','resize','orientationchange'].forEach(function(e){ addEventListener(e,fitVh); });
if(window.visualViewport){ visualViewport.addEventListener('resize',fitVh); visualViewport.addEventListener('scroll',fitVh); }
var n=0, p=setInterval(function(){ fitVh(); if(++n>=10) clearInterval(p); },500); fitVh();
})();
"""

def bloco(cfg):
    js = JS.replace("__CFG__", json.dumps(cfg, ensure_ascii=False))
    return f"{INI}\n<style>{CSS.strip()}</style>\n<script>{js.strip()}</script>\n{FIM}"

def aplicar(path, cfgs):
    nome = os.path.splitext(os.path.basename(path))[0]
    cfg = dict(cfgs[nome]); cfg.setdefault("key", nome)
    s = open(path, encoding="utf-8").read()
    s = re.sub(re.escape(INI) + r".*?" + re.escape(FIM) + r"\n?", "", s, flags=re.S)
    i = s.find("<!-- galeria:inicio")
    if i < 0: i = s.rindex("</body>")
    s = s[:i] + bloco(cfg) + "\n" + s[i:]
    s = re.sub(r'<meta name="viewport" content="[^"]*">',
               '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">', s, count=1)
    open(path, "w", encoding="utf-8").write(s)
    print(nome, len(s.encode()))

if __name__ == "__main__":
    cfgs = json.load(open(os.path.join(AQUI, "trilhos.json"), encoding="utf-8"))
    for p in sys.argv[1:]: aplicar(p, cfgs)
