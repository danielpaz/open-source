#!/usr/bin/env python3
"""Liga cada app do acervo ao galer.ia.br.

Injeta em apps/*.html um bloco único (entre <!-- galeria:inicio --> e <!-- galeria:fim -->, antes de </body>) com:
  1. um item "galer.ia" no menu do app — clonado do botão de tema (ou do último botão) do <nav> do próprio app,
     para herdar o visual, e inserido logo depois dele; sem <nav>, vai para o fim do <header>;
  2. um painel "Mais obras" (<dialog>) aberto por esse item: três obras da mesma sala, com link, e o link para a
     galeria inteira. Os links abrem em aba nova (o Google Sites não deixa o embed trocar a página de cima);
  3. o trilho sem rolagem (padrão do acervo): se o menu lateral não cabe na tela, aperta o espaçamento dos itens e, se
     ainda faltar espaço, junta os últimos itens num item "Mais" (lista ao lado do trilho). A base fica sempre visível.
Os dados (obras, salas, contagem) vêm do DATA do index.html, então rodar de novo depois de mudar o acervo.
Uso: python3 tools/galeria.py            (todos os apps de sites.json)
     python3 tools/galeria.py apps/x.html (só alguns)
"""
import json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INI, FIM = "<!-- galeria:inicio -->", "<!-- galeria:fim -->"
HOME = "https://www.galer.ia.br/"

def dados():
    s = open(os.path.join(RAIZ, "index.html"), encoding="utf-8").read()
    i = s.index("const DATA = ") + len("const DATA = ")
    d, _ = json.JSONDecoder().raw_decode(s[i:])
    return d

def payload(d, caminho):
    works = d["works"]
    rooms = {r["id"]: r["name"] for r in d["rooms"]}
    eu = next((w for w in works if w["url"].rstrip("/").endswith(caminho)), None)
    sala = eu["rooms"][0] if eu else None
    if eu:
        k = works.index(eu)
        ordem = works[k + 1:] + works[:k]
    else:
        ordem = list(works)
    mesma = [w for w in ordem if sala in w["rooms"]]
    outras = [w for w in ordem if w not in mesma]
    picks = (mesma + outras)[:3]
    return {
        "sala": rooms.get(sala),
        "home": HOME,
        "obras": [{"n": w["name"], "u": w["url"], "p": w["plaq"]} for w in picks],
    }

CSS = r"""
.gx-ico{display:inline-block;flex:none}
.gx-dlg{border:0;padding:0;margin:auto;max-width:min(440px,calc(100vw - 32px));width:100%;max-height:calc(100dvh - 32px);
  border-radius:18px;background:var(--gx-bg,#fff);color:var(--gx-fg,#16201B);font:inherit;
  box-shadow:0 30px 80px -20px rgba(0,0,0,.55);overflow:auto;overscroll-behavior:contain}
.gx-dlg::backdrop{background:rgba(10,12,14,.55);backdrop-filter:blur(2px)}
.gx-in{padding:22px 22px 18px;display:flex;flex-direction:column;gap:14px;text-align:left}
.gx-top{display:flex;align-items:center;gap:12px}
.gx-top svg{width:42px;height:42px;border-radius:10px;flex:none;box-shadow:0 0 0 1px color-mix(in srgb,currentColor 22%,transparent)}
.gx-eye{font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:0}
.gx-h{font-size:22px;line-height:1.1;margin:2px 0 0;font-weight:700;letter-spacing:-.01em}
.gx-p{margin:0;font-size:14.5px;line-height:1.5;opacity:.85}
.gx-sub{margin:4px 0 0;font-size:12px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}
.gx-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.gx-list a{display:block;padding:11px 14px;border-radius:12px;text-decoration:none;color:inherit;
  border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 4%,transparent)}
.gx-list a:hover,.gx-list a:focus-visible{border-color:#FB6C2B;outline:none}
.gx-list b{display:block;font-size:16px;font-weight:650}
.gx-list span{display:block;font-size:12.5px;opacity:.72;margin-top:2px}
.gx-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.gx-all{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:12px;
  background:var(--gx-fg,#191A1C);color:var(--gx-bg,#F3F1EC);text-decoration:none;font-weight:650;font-size:15px}
.gx-all:hover,.gx-all:focus-visible{background:#FB6C2B;color:#191A1C;outline:none}
.gx-x{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);
  background:transparent;color:inherit;font:inherit;font-size:15px;cursor:pointer}
"""

JS = r"""
(function(){
var G=__DADOS__;
var T={
 pt:{item:'galer.ia',aria:'Mais obras do galer.ia.br',eye:'Uma obra do',p:'Livros e tradições que atravessaram séculos, transformados em apps para ler, rezar, jogar e decidir — um arquivo cada, em três idiomas, sem cadastro.',sub:'Mais obras · ',subx:'Mais obras',all:'Ver todas as obras',x:'Fechar'},
 en:{item:'galer.ia',aria:'More works from galer.ia.br',eye:'A work from',p:'Books and traditions that crossed centuries, turned into apps to read, pray, play and decide — one file each, in three languages, no sign-up.',sub:'More works · ',subx:'More works',all:'See all works',x:'Close'},
 es:{item:'galer.ia',aria:'Más obras de galer.ia.br',eye:'Una obra de',p:'Libros y tradiciones que atravesaron siglos, convertidos en apps para leer, rezar, jugar y decidir — un archivo cada una, en tres idiomas, sin registro.',sub:'Más obras · ',subx:'Más obras',all:'Ver todas las obras',x:'Cerrar'}};
function L(){var l=(document.documentElement.getAttribute('lang')||'pt').slice(0,2).toLowerCase();return T[l]?l:'pt'}
var NS='http://www.w3.org/2000/svg';
var GP='M46 246V262Q46 340 77.0 395.5Q108 451 159.5 480.5Q211 510 272 510Q340 510 375.0 486.0Q410 462 426 436H444V496H568V-88Q568 -139 538.0 -169.5Q508 -200 458 -200H126V-90H414Q442 -90 442 -60V69H424Q414 53 396.0 36.5Q378 20 348.0 9.0Q318 -2 272 -2Q211 -2 159.5 27.5Q108 57 77.0 112.5Q46 168 46 246ZM308 108Q366 108 405.0 145.0Q444 182 444 249V259Q444 327 405.5 363.5Q367 400 308 400Q250 400 211.0 363.5Q172 327 172 259V249Q172 182 211.0 145.0Q250 108 308 108Z';
function mono(solid){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 80 80');s.setAttribute('aria-hidden','true');s.setAttribute('class','gx-ico');
 s.innerHTML=solid?'<rect width="80" height="80" rx="19" fill="#191A1C"/><path transform="translate(11.88 55.92) scale(0.0704 -0.0704)" d="'+GP+'" fill="#F3F1EC"/><rect x="54.88" y="45.92" width="10" height="10" fill="#FB6C2B"/>'
 :'<rect x="4" y="4" width="72" height="72" rx="17" fill="none" stroke="currentColor" stroke-width="6"/><path transform="translate(11.88 55.92) scale(0.0704 -0.0704)" d="'+GP+'" fill="currentColor"/><rect x="54.88" y="45.92" width="10" height="10" fill="#FB6C2B"/>';return s}
function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&(r.width>0||r.height>0)}
function ctrls(root){return [].slice.call(root.querySelectorAll('button,a[href],[role=button],[role=tab]')).filter(function(b){return !b.closest('.gx-item')&&!b.closest('dialog')})}
function inView(e){var r=e.getBoundingClientRect();return vis(e)&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth}
function cheio(b){return !!(b.querySelector('svg')||b.textContent.trim())}
function eTema(b){var g=b.parentElement&&b.parentElement.closest('[role=group],[aria-label]');
 return /them|tema|dark|claro|escuro/i.test((b.id||'')+' '+(b.getAttribute('aria-label')||'')+' '+(b.getAttribute('title')||'')+' '+(typeof b.className==='string'?b.className:'')+' '+(g&&g!==document.body?(g.getAttribute('aria-label')||''):''))}
function eLang(b){return b.hasAttribute('data-lang')||/^(pt|en|es|id|ar|fr|hi|it)$/i.test(b.textContent.trim())||/lang|idioma/i.test((b.id||'')+' '+(b.getAttribute('aria-label')||''))}
function ultimo(a){return a[a.length-1]}
function alvo(){
 var tb=document.querySelector('.trilho-base');if(tb){var tbs=ctrls(tb).filter(cheio);if(vis(tb)&&tbs.length)return ultimo(tbs);var mb=document.getElementById('trilho-menu');if(mb)return mb}
 var bs=ctrls(document).filter(function(b){return inView(b)&&cheio(b)});
 var em=function(sel){return function(b){return !!b.closest(sel)}};
 var t=bs.filter(eTema);
 var p=ultimo(t.filter(em('nav,aside')));if(p)return p;
 var navs=[].slice.call(document.querySelectorAll('nav')).filter(function(n){return inView(n)&&!n.closest('dialog')&&ctrls(n).filter(function(x){return cheio(x)&&inView(x)}).length});
 navs.sort(function(a,b){return ctrls(b).length-ctrls(a).length});
 if(navs[0]){var nb=ctrls(navs[0]).filter(function(x){return cheio(x)&&inView(x)});return ultimo(nb.filter(eTema))||ultimo(nb)}
 return ultimo(t.filter(em('header')))||ultimo(t)||ultimo(bs.filter(eLang))||ultimo(bs.filter(em('header')))||null;
}
function textos(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),a=[],n;while(n=w.nextNode())if(n.nodeValue.trim()&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('svg')))a.push(n);return a}
function item(ref){
 var c=ref.cloneNode(true);
 [c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function(e){
  [].slice.call(e.attributes).forEach(function(a){if(/^(id|for|href|on[a-z]+|aria-(pressed|selected|current|expanded|controls|checked)|data-.*|tabindex|x-.*|v-.*|hx-.*|ng-.*|wire:.*|[@:#].*)$/.test(a.name))e.removeAttribute(a.name)});
  if(typeof e.className==='string'&&e.className)e.className=e.className.split(/\s+/).filter(function(k){return !/^(is-)?(active|on|sel|selected|current|ativo|ativa)$/i.test(k)&&!/^trilho-(tema|lang)$/.test(k)}).join(' ');
 });
 c.classList.add('gx-item');c.setAttribute('aria-label',T[L()].aria);c.setAttribute('title',T[L()].aria);
 if(c.tagName==='BUTTON')c.type='button';else c.setAttribute('role','button'),c.setAttribute('tabindex','0');
 var sv=c.querySelector('svg'),tx=textos(c),m=mono(false);
 if(sv){var r=sv.getBoundingClientRect?null:null;['width','height','class','style'].forEach(function(k){var v=sv.getAttribute(k);if(k==='class'&&v)v=v.split(/\s+/).filter(function(x){return !/(moon|sun|lua|sol|dark|light|claro|escuro|night|day)/i.test(x)}).join(' ');if(v)m.setAttribute(k,k==='class'?v+' gx-ico':v)});
  var os=ref.querySelector('svg'),rr=os&&os.getBoundingClientRect();if(rr&&rr.width){m.style.width=rr.width+'px';m.style.height=rr.height+'px'}
  sv.parentNode.replaceChild(m,sv);[].slice.call(c.querySelectorAll('svg')).forEach(function(o){if(o!==m&&!m.contains(o))o.parentNode.removeChild(o)});
  if(tx.length){tx[tx.length-1].nodeValue=T[L()].item;tx.slice(0,-1).forEach(function(n){n.nodeValue=''})}}
 else if(tx.length>1){var ic=tx[0],ip=ic.parentNode;m.style.width='1.15em';m.style.height='1.15em';m.style.verticalAlign='-.2em';
  if(ip!==c&&textos(ip).length===1){ip.textContent='';ip.appendChild(m)}else{ip.insertBefore(m,ic);ic.nodeValue=''}
  tx[tx.length-1].nodeValue=T[L()].item;tx.slice(1,-1).forEach(function(n){n.nodeValue=''})}
 else if(tx.length===1){var lab=tx[0].nodeValue.trim();m.style.width='1.15em';m.style.height='1.15em';m.style.verticalAlign='-.2em';
  if(lab.length<=3){tx[0].parentNode.insertBefore(m,tx[0]);tx[0].nodeValue=''}else tx[0].nodeValue=T[L()].item}
 else{m.style.width='1.3em';m.style.height='1.3em';c.appendChild(m)}
 function go(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();abrir()}
 c.addEventListener('click',go);c.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&c.tagName!=='BUTTON')go(e)});
 ['pointerdown','mousedown','touchstart'].forEach(function(t){c.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
 return c;
}
function ajusta(c,r){
 var a=r.getBoundingClientRect(),b=c.getBoundingClientRect(),p=c.parentElement,ps=getComputedStyle(p);
 if(b.top>=a.bottom-2&&b.left<a.left){
  var n=[].slice.call(p.children).filter(vis).length;
  if(ps.display.indexOf('grid')>=0)p.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
  else if(ps.display.indexOf('flex')>=0)p.style.flexWrap='nowrap';
  b=c.getBoundingClientRect();
 }
 var cs=getComputedStyle(c);
 if((cs.position==='fixed'||cs.position==='absolute')&&b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top)c.style.transform='translateX(-'+Math.round(a.width+8)+'px)';
}
var tent=0;
function por(){var it=document.querySelector('.gx-item');var tb0=document.querySelector('.trilho-base');if(it&&it.isConnected&&tb0&&vis(tb0)&&!tb0.contains(it)){it.remove();tent=0;it=null}if(it&&it.isConnected){if(inView(it)||tent>6)return;tent++;it.remove()}var r=alvo();if(!r||!r.parentNode)return;var c=item(r);r.parentNode.insertBefore(c,r.nextSibling);try{ajusta(c,r)}catch(e){}}
function cor(){var cands=[document.querySelector('main'),document.getElementById('app'),document.body,document.documentElement],bg='',fg='';
 for(var i=0;i<cands.length;i++){var e=cands[i];if(!e)continue;var c=getComputedStyle(e);if(!fg)fg=c.color;var b=c.backgroundColor;if(b&&b!=='transparent'&&!/rgba\(.*,\s*0\)$/.test(b)){bg=b;break}}
 return {bg:bg||'#ffffff',fg:fg||'#16201B'}}
var dlg;
function abrir(){
 var t=T[L()],l=L();
 if(!dlg){dlg=document.createElement('dialog');dlg.className='gx-dlg';dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});document.body.appendChild(dlg)}
 var k=cor();dlg.style.setProperty('--gx-bg',k.bg);dlg.style.setProperty('--gx-fg',k.fg);dlg.setAttribute('lang',l);dlg.setAttribute('aria-label',t.aria);
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 var li=G.obras.map(function(o){return '<li><a href="'+esc(o.u)+'" target="_blank" rel="noopener"><b>'+esc(o.n[l]||o.n.pt)+'</b><span>'+esc(o.p[l]||o.p.pt)+'</span></a></li>'}).join('');
 dlg.innerHTML='<div class="gx-in"><div class="gx-top"><span class="gx-m"></span><div><p class="gx-eye">'+esc(t.eye)+'</p><p class="gx-h">galer.ia.br</p></div></div>'+
  '<p class="gx-p">'+esc(t.p)+'</p><p class="gx-sub">'+esc(G.sala?t.sub+(G.sala[l]||G.sala.pt):t.subx)+'</p>'+
  '<ul class="gx-list">'+li+'</ul><div class="gx-row"><a class="gx-all" href="'+esc(G.home)+'" target="_blank" rel="noopener">'+esc(t.all)+' →</a><button type="button" class="gx-x">'+esc(t.x)+'</button></div></div>';
 dlg.querySelector('.gx-m').appendChild(mono(true));
 dlg.querySelector('.gx-x').addEventListener('click',function(){dlg.close()});
 try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}
}
var tm;function agenda(){clearTimeout(tm);tm=setTimeout(por,120)}
function ini(){por();try{new MutationObserver(agenda).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})}catch(e){}var n=0,iv=setInterval(function(){por();if(++n>20)clearInterval(iv)},500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ini);else ini();
})();
"""

TRILHO_JS = r"""
(function(){'use strict';
/* Trilho sem rolagem (padrão do acervo): se o menu lateral não cabe na altura da tela, primeiro aperta o espaçamento dos
   itens; se ainda faltar espaço, junta os últimos itens do menu num item "Mais", que abre uma lista ao lado do trilho.
   Idioma, tema e galer.ia (a base do trilho) ficam sempre visíveis. */
var TX={pt:'Mais',en:'More',es:'Más'};
function L(){var l=((document.documentElement.getAttribute('lang')||'pt')+'').slice(0,2).toLowerCase();return TX[l]?l:'en'}
function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&(r.width>0||r.height>0)}
var ACT=/^(is-)?(active|on|sel|selected|current|ativo|ativa)$/i;
var rail=null,base=null,mais=null,pop=null,dobrados=[],ocupado=false,ultimaAssin='';
function acha(){var g=document.querySelector('.gx-item');if(!g)return false;base=g.parentElement;var e=g;rail=null;
 while(e&&e!==document.body){var r=e.getBoundingClientRect();if(r.width>170)break;if(e!==g)rail=e;e=e.parentElement}
 if(!rail)return false;if(base===rail)base=null;return true}
function protegido(b){if(b.classList.contains('gx-item')||b.closest('.gx-mais'))return true;if(base&&base.contains(b))return true;
 var tx=(b.id||'')+' '+(b.getAttribute('aria-label')||'')+' '+(typeof b.className==='string'?b.className:'');
 return /them|tema|dark|claro|escuro|lang|idioma|font|trilho-menu|btn-menu/i.test(tx)||/^(pt|en|es)$/i.test(b.textContent.trim())}
function itens(){return [].slice.call(rail.querySelectorAll('button,[role=tab],a[href]')).filter(function(b){return vis(b)&&!protegido(b)&&!b.closest('dialog')&&(b.querySelector('svg')||b.textContent.trim())})}
function botoes(){return [].slice.call(rail.querySelectorAll('button,[role=tab],a[href]')).filter(vis)}
function cabe(){if(rail.scrollHeight>rail.clientHeight+1)return false;
 var cs=[].slice.call(rail.querySelectorAll('*')).filter(function(c){return c.children.length&&vis(c)&&c.querySelector('button,a[href]')});
 if(cs.some(function(c){var o=getComputedStyle(c).overflowY;return (o==='auto'||o==='scroll')&&c.clientHeight>0&&c.scrollHeight>c.clientHeight+1}))return false;
 var bs=botoes();if(!bs.length)return true;
 for(var i=0;i<bs.length;i++){var a=bs[i].getBoundingClientRect();if(a.bottom>innerHeight+1)return false;
  for(var j=i+1;j<bs.length;j++){if(bs[i].contains(bs[j])||bs[j].contains(bs[i]))continue;var c=bs[j].getBoundingClientRect();
   if(Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3&&Math.min(a.right,c.right)-Math.max(a.left,c.left)>3)return false}}
 return true}
var estilo=null;function icones(on){if(!estilo){estilo=document.createElement('style');estilo.textContent='.gx-icones button,.gx-icones [role=tab],.gx-icones a[href]{font-size:0!important;line-height:0!important;gap:0!important;padding-top:4px!important;padding-bottom:4px!important;min-height:0!important}.gx-icones svg{width:20px!important;height:20px!important}';document.head.appendChild(estilo)}if(rail)rail.classList.toggle('gx-icones',!!on)}
function desfaz(){icones(false);fechaPop();dobrados.forEach(function(b){b.style.removeProperty('display');b.removeAttribute('data-gx-dobra')});dobrados=[];
 if(mais&&mais.parentNode)mais.parentNode.removeChild(mais);mais=null;
 [].slice.call(document.querySelectorAll('[data-gx-p]')).forEach(function(x){var o=x.getAttribute('data-gx-p').split('|');x.style.paddingTop=o[0];x.style.paddingBottom=o[1];x.style.rowGap=o[2]||'';x.removeAttribute('data-gx-p')})}
function guarda(x){if(!x.hasAttribute('data-gx-p'))x.setAttribute('data-gx-p',(x.style.paddingTop||'')+'|'+(x.style.paddingBottom||'')+'|'+(x.style.rowGap||''))}
function compacta(){var bs=botoes();for(var k=0;k<10&&!cabe();k++){var mud=false;bs.forEach(function(x){var c=getComputedStyle(x),t=parseFloat(c.paddingTop)||0,b=parseFloat(c.paddingBottom)||0;
 if(t>2||b>2){guarda(x);x.style.paddingTop=Math.max(2,t-1)+'px';x.style.paddingBottom=Math.max(2,b-1)+'px';mud=true}});if(!mud)break}}
function textos(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),a=[],n;while(n=w.nextNode())if(n.nodeValue.trim()&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('svg')))a.push(n);return a}
var NS='http://www.w3.org/2000/svg';
function pontos(){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('fill','currentColor');s.innerHTML='<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>';return s}
function limpa(c){[c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function(e){[].slice.call(e.attributes).forEach(function(a){if(/^(id|for|href|on[a-z]+|aria-(pressed|selected|current|expanded|controls|checked)|data-.*|tabindex|style)$/.test(a.name)&&!(e!==c&&a.name==='style'&&e.tagName.toLowerCase()==='svg'))e.removeAttribute(a.name)});
 if(e===c&&typeof e.className==='string')e.className=e.className.split(/\s+/).filter(function(k){return !ACT.test(k)}).join(' ')})}
function criaMais(ref){var c=ref.cloneNode(true);limpa(c);c.classList.add('gx-mais');if(c.tagName==='BUTTON')c.type='button';else{c.setAttribute('role','button');c.setAttribute('tabindex','0')}
 var sv=c.querySelector('svg'),tx=textos(c),m=pontos();
 if(sv){['width','height','class'].forEach(function(k){var v=sv.getAttribute(k);if(v)m.setAttribute(k,v)});var os=ref.querySelector('svg'),rr=os&&os.getBoundingClientRect();if(rr&&rr.width){m.style.width=rr.width+'px';m.style.height=rr.height+'px'}
  sv.parentNode.replaceChild(m,sv);[].slice.call(c.querySelectorAll('svg')).forEach(function(o){if(o!==m)o.parentNode.removeChild(o)});tx.slice(0,-1).forEach(function(n){n.nodeValue=''})}
 else if(tx.length>1){var ic=tx[0];m.style.width='1.15em';m.style.height='1.15em';m.style.verticalAlign='-.2em';ic.parentNode.insertBefore(m,ic);ic.nodeValue='';tx.slice(1,-1).forEach(function(n){n.nodeValue=''})}
 else if(!tx.length){m.style.width='1.3em';m.style.height='1.3em';c.appendChild(m)}
 var t2=textos(c);if(t2.length)t2[t2.length-1].nodeValue=TX[L()];c.setAttribute('aria-label',TX[L()]);c.setAttribute('aria-haspopup','true');c.setAttribute('aria-expanded','false');
 c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();pop?fechaPop():abrePop()});
 ['pointerdown','mousedown','touchstart'].forEach(function(tp){c.addEventListener(tp,function(e){e.stopPropagation()},{passive:true})});
 return c}
function dobra(){var its=itens();if(cabe()||its.length<3)return;
 mais=criaMais(its[its.length-1]);var ult=its[its.length-1];ult.parentNode.insertBefore(mais,ult.nextSibling);
 for(var k=its.length-1;k>=1&&!cabe();k--){var b=its[k];b.setAttribute('data-gx-dobra','');b.style.setProperty('display','none','important');dobrados.unshift(b)}
 marca()}
function ativo(b){var c=b.getAttribute('aria-current');return c==='page'||c==='true'||b.getAttribute('aria-selected')==='true'||[].slice.call(b.classList).some(function(k){return ACT.test(k)})}
var marcadas=[];function marca(){if(!mais)return;marcadas.forEach(function(k){mais.classList.remove(k)});marcadas=[];mais.removeAttribute('aria-current');
 var a=dobrados.filter(ativo)[0];if(!a)return;var vis1=itens().filter(function(x){return x!==mais})[0];
 marcadas=[].slice.call(a.classList).filter(function(k){return !vis1||!vis1.classList.contains(k)});marcadas.forEach(function(k){mais.classList.add(k)});mais.setAttribute('aria-current','page')}
function cores(){var e=rail,bg='',fg=getComputedStyle(rail).color;while(e){var c=getComputedStyle(e).backgroundColor;if(c&&c!=='transparent'&&!/rgba\(\d+,\s*\d+,\s*\d+,\s*0\)/.test(c)){bg=c;break}e=e.parentElement}return {bg:bg||'#fff',fg:fg}}
function abrePop(){fechaPop();if(!mais)return;var k=cores();pop=document.createElement('div');pop.className='gx-mais-pop';pop.setAttribute('role','menu');
 pop.style.cssText='position:fixed;z-index:2147483000;min-width:170px;max-width:240px;padding:6px;border-radius:12px;box-shadow:0 18px 50px -12px rgba(0,0,0,.45);border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:'+k.bg+';color:'+k.fg+';font:inherit;display:flex;flex-direction:column;gap:2px';
 dobrados.forEach(function(b){var o=document.createElement('button');o.type='button';o.setAttribute('role','menuitem');
  o.style.cssText='display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-radius:8px;padding:10px 12px;color:inherit;font:inherit;font-size:.92rem;cursor:pointer';
  var sv=b.querySelector('svg');if(sv){var s2=sv.cloneNode(true);s2.removeAttribute('class');s2.style.cssText='width:20px;height:20px;flex:none';o.appendChild(s2)}
  var t=textos(b).map(function(n){return n.nodeValue.trim()}).filter(Boolean),lab=t.length?t[t.length-1]:(b.getAttribute('aria-label')||'');
  if(!sv&&t.length>1){var ic=document.createElement('span');ic.textContent=t[0];ic.style.cssText='width:20px;text-align:center;flex:none';o.appendChild(ic)}
  var sp=document.createElement('span');sp.textContent=lab;o.appendChild(sp);if(ativo(b))o.style.fontWeight='700';
  o.addEventListener('click',function(){fechaPop();b.click();setTimeout(marca,80);setTimeout(marca,400)});pop.appendChild(o)});
 document.body.appendChild(pop);var r=mais.getBoundingClientRect(),rr=rail.getBoundingClientRect(),h=pop.getBoundingClientRect().height;
 pop.style.left=Math.round(rr.right+6)+'px';pop.style.top=Math.round(Math.max(8,Math.min(r.top,innerHeight-h-8)))+'px';mais.setAttribute('aria-expanded','true');
 var f=pop.querySelector('button');if(f)try{f.focus({preventScroll:true})}catch(e){}}
function fechaPop(){if(pop&&pop.parentNode)pop.parentNode.removeChild(pop);pop=null;if(mais)mais.setAttribute('aria-expanded','false')}
document.addEventListener('click',function(e){if(pop&&!pop.contains(e.target)&&!(mais&&mais.contains(e.target)))fechaPop();if(mais)setTimeout(marca,120)},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')fechaPop()});
function assin(){return innerWidth+'x'+innerHeight+':'+(rail?rail.querySelectorAll('button,[role=tab],a[href]').length:0)+':'+L()}
function ajusta(forca){if(ocupado)return;if(!acha())return;var a=assin();if(!forca&&a===ultimaAssin)return;ocupado=true;
 try{desfaz();compacta();if(!cabe())dobra();if(!cabe())icones(true);}catch(e){}ultimaAssin=assin();ocupado=false}
var tm;function agenda(f){clearTimeout(tm);tm=setTimeout(function(){ajusta(f)},180)}
function ini(){ajusta(true);[600,1600,3500,6000].forEach(function(t){setTimeout(function(){ajusta(true)},t)});
 addEventListener('resize',function(){agenda(true)});if(window.visualViewport)visualViewport.addEventListener('resize',function(){agenda(true)});
 try{new MutationObserver(function(ms){if(ocupado)return;if(ms.some(function(m){return rail&&(rail.contains(m.target)||m.target.contains&&m.target.contains(rail))&&!(m.target.closest&&m.target.closest('.gx-mais'))}))agenda(false)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
 try{new MutationObserver(function(){agenda(true)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(ini,200)});else setTimeout(ini,200);
})();
"""

def bloco(p):
    js = JS.replace("__DADOS__", json.dumps(p, ensure_ascii=False).replace("</", "<\\/"))
    return f"{INI}\n<style>{CSS.strip()}</style>\n<script>{js.strip()}</script>\n<script>{TRILHO_JS.strip()}</script>\n{FIM}\n"

def aplicar(path, d, mapa):
    rel = os.path.relpath(os.path.abspath(path), RAIZ)
    caminho = mapa[rel]
    s = open(path, encoding="utf-8").read()
    s = re.sub(re.escape(INI) + r".*?" + re.escape(FIM) + r"\n?", "", s, flags=re.S)
    i = s.rfind("</body>")
    if i < 0: raise SystemExit(f"{rel}: sem </body>")
    s = s[:i] + bloco(payload(d, caminho)) + s[i:]
    open(path, "w", encoding="utf-8").write(s)
    print(f"{rel:28} {caminho}")

if __name__ == "__main__":
    d = dados()
    m = json.load(open(os.path.join(RAIZ, "sites.json"), encoding="utf-8"))
    mapa = {p["arquivo"]: p["caminho"] for p in m["paginas"] if p["arquivo"].startswith("apps/")}
    alvos = sys.argv[1:] or [os.path.join(RAIZ, a) for a in sorted(mapa)]
    for a in alvos: aplicar(a, d, mapa)
