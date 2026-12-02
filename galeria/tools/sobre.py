#!/usr/bin/env python3
"""Tela Sobre padrão das obras do galer.ia.br, com o histórico do livro de origem.

Injeta em apps/*.html um bloco único (entre <!-- sobre:inicio --> e <!-- sobre:fim -->, antes de </body>) que, em tempo
de execução:
  - modo "novo": cria o item "Sobre" como último item do menu do app (clonado do último item, para herdar o visual,
    logo acima da base com idioma, tema e galer.ia) e a tela Sobre dentro do <main> do app, com a ficha da obra
    (descrição e placa do DATA do index.html) e o histórico do livro;
  - modo "existente": acrescenta o histórico à tela Sobre que o app já tem (alvo/onde/botao em tools/sobre.json);
  - modo "atalho": o app já tem a própria tela Sobre, aberta por um botão fora do menu (botao): o item Sobre do trilho
    passa a abri-la e o botão antigo é escondido.
Conteúdo: "livro" (histórico do livro de origem) e/ou "como" (como a obra funciona, para as que não vêm de livro).
O texto vem de tools/sobre.json (PT/EN/ES); o idioma acompanha o <html lang> do app. Rodar depois de tema.py/trilho.py
e antes de galeria.py:  python3 tools/sobre.py  (todos os apps de sobre.json)  ou  python3 tools/sobre.py apps/x.html
"""
import json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INI, FIM = "<!-- sobre:inicio -->", "<!-- sobre:fim -->"

UI = {
    "pt": {"item": "Sobre", "obra": "Sobre esta obra", "livro": "O livro", "jogo": "O jogo de origem", "fontes": "As fontes", "como": "Como funciona", "rodape": "Uma obra do galer.ia.br"},
    "en": {"item": "About", "obra": "About this work", "livro": "The book", "jogo": "The original game", "fontes": "The sources", "como": "How it works", "rodape": "A work from galer.ia.br"},
    "es": {"item": "Acerca", "obra": "Sobre esta obra", "livro": "El libro", "jogo": "El juego original", "fontes": "Las fuentes", "como": "Cómo funciona", "rodape": "Una obra de galer.ia.br"},
}

JS = r"""
(function(){'use strict';
var P=__P__,UI=__UI__;
function L(){var l=((document.documentElement.getAttribute('lang')||'pt')+'').slice(0,2).toLowerCase();return UI[l]?l:'en'}
function t(o){return o?(o[L()]||o.pt||''):''}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function vis(e){if(!e)return false;var r=e.getBoundingClientRect(),c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&(r.width>0||r.height>0)}
var css=document.createElement('style');css.textContent='.sb-bloco{font:inherit;color:inherit}.sb-view{max-width:680px;margin:0 auto;padding:20px 18px calc(56px + env(safe-area-inset-bottom));line-height:1.6;text-align:left}'+
'.sb-view h2,.sb-bloco h2{font-size:1.5rem;line-height:1.2;margin:.2em 0 .5em}.sb-bloco h3{font-size:1.15rem;line-height:1.25;margin:1.4em 0 .2em}'+
'.sb-kick{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:0 0 .3em}.sb-ficha{font-style:italic;opacity:.75;margin:0 0 .8em;font-size:.95em}'+
'.sb-bloco p{margin:0 0 .9em}.sb-sep{border:0;border-top:1px solid currentColor;opacity:.18;margin:1.6em 0}.sb-pe{font-size:.8rem;opacity:.65;margin-top:2em}.sb-pe a{color:inherit}'+
'.sb-view[hidden]{display:none!important}';
document.head.appendChild(css);
function paras(s){return String(s).split(/\n\n+/).map(function(p){return '<p>'+esc(p)+'</p>'}).join('')}
function comoHTML(){return P.como?'<p class="sb-kick">'+esc(UI[L()].como)+'</p>'+paras(t(P.como)):''}
function histHTML(){var x=[];if(P.livro)x.push(livroHTML('h3'));if(P.como)x.push(comoHTML());return x.join('<hr class="sb-sep">')}
function livroHTML(nivel){var b=P.livro,h=nivel||'h3';
 return '<p class="sb-kick">'+esc(UI[L()][P.fonte||'livro'])+'</p><'+h+'>'+esc(t(b.titulo))+'</'+h+'><p class="sb-ficha">'+esc(t(b.ficha))+'</p>'+paras(t(b.texto))}
function telaHTML(){var o=P.obra||{};
 return '<div class="sb-bloco">'+(o.nome?'<p class="sb-kick">'+esc(UI[L()].obra)+'</p><h2>'+esc(t(o.nome))+'</h2>'+(o.plaq?'<p class="sb-ficha">'+esc(t(o.plaq))+'</p>':'')+(o.desc?'<p>'+esc(t(o.desc))+'</p>':''):'')+
  '<hr class="sb-sep">'+histHTML()+'<p class="sb-pe">'+esc(UI[L()].rodape)+' · <a href="https://www.galer.ia.br/" target="_blank" rel="noopener">galer.ia.br</a> · <a href="mailto:info@galer.ia.br">info@galer.ia.br</a></p></div>'}

/* ---------- modo existente: acrescenta o histórico à tela Sobre do app ---------- */
function existente(){
 var aberto=!P.botao;
 function bloco(){var d=document.createElement('section');d.className='sb-bloco sb-hist';d.innerHTML='<hr class="sb-sep">'+histHTML();return d}
 function poe(){if(!aberto)return;var a=[].slice.call(document.querySelectorAll(P.alvo)).filter(vis)[0];if(!a)return;var x=a.querySelector('.sb-hist');
  if(x){if(x.getAttribute('data-l')!==L()){x.innerHTML=(P.onde==='inicio'?histHTML()+'<hr class="sb-sep">':'<hr class="sb-sep">'+histHTML());x.setAttribute('data-l',L())}return}
  x=bloco();x.setAttribute('data-l',L());
  if(P.onde==='inicio'){x.innerHTML=histHTML()+'<hr class="sb-sep">';a.insertBefore(x,a.firstChild)}
  else if(P.onde==='depois-titulo'){var h=a.querySelector('h1,h2');if(!h){a.insertBefore(x,a.firstChild)}else{var r=h,n=h.nextElementSibling;if(n&&n.tagName==='P'&&n.textContent.length<200)r=n;r.parentNode.insertBefore(x,r.nextSibling)}}
  else a.appendChild(x)}
 if(P.botao){document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a,[role=tab]');if(!b)return;
  if(b.matches(P.botao)){aberto=true;setTimeout(poe,30);setTimeout(poe,250)}else if(b.closest('nav,aside,header')&&!b.closest('.trilho-base,.nav-base,.base')&&!/them|tema|lang|idioma|dark|claro|escuro/i.test((b.id||'')+' '+(b.getAttribute('aria-label')||'')+' '+(typeof b.className==='string'?b.className:''))&&!b.classList.contains('gx-item'))aberto=false},true)}
 document.addEventListener('click',function(){setTimeout(poe,60);setTimeout(poe,300)},true);
 new MutationObserver(function(){poe()}).observe(document.body,{childList:true,subtree:true});
 new MutationObserver(function(){if(P.onde==='inicio'){var x=document.querySelector('.sb-hist');if(x){x.innerHTML=histHTML()+'<hr class="sb-sep">';x.setAttribute('data-l',L())}}else poe()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 poe();
}

/* ---------- modo novo: item Sobre + tela própria ---------- */
var ACT=/^(is-)?(active|on|sel|selected|current|ativo|ativa)$/i;
function base(){return document.querySelector('.trilho-base,.nav-base')}
function trilho(){var b=base();return b?(b.closest('nav,aside')||b.parentElement):document.querySelector('nav')}
function protegido(b){if(b.classList.contains('gx-item')||b.classList.contains('gx-mais')||b.closest('.trilho-base,.nav-base'))return true;
 var tx=(b.id||'')+' '+(b.getAttribute('aria-label')||'')+' '+(typeof b.className==='string'?b.className:'');
 return /them|tema|dark|claro|escuro|lang|idioma|font|letra/i.test(tx)||/^(pt|en|es|id|ar)$/i.test(b.textContent.trim())}
function itens(){var r=trilho();if(!r)return [];var todos=[].slice.call(r.querySelectorAll('button,[role=tab],a[href]')).filter(function(b){return !b.closest('dialog')&&!b.classList.contains('sb-item')}),out=[];
 for(var i=0;i<todos.length;i++){var b=todos[i];if(protegido(b))break;if(vis(b)&&(b.querySelector('svg')||b.textContent.trim()))out.push(b)}
 return out}
function ehAtivo(b){var c=b.getAttribute('aria-current');return c==='page'||c==='true'||b.getAttribute('aria-selected')==='true'||[].slice.call(b.classList).some(function(k){return ACT.test(k)})}
function ativo(bs){var a=bs.filter(ehAtivo);if(a.length)return a[0];
 var u=bs.filter(function(b){return [].slice.call(b.classList).some(function(k){return bs.every(function(o){return o===b||!o.classList.contains(k)})})});return u.length===1?u[0]:null}
function classesAtivas(a,bs){var o=bs.filter(function(b){return b!==a})[0];return [].slice.call(a.classList).filter(function(k){return !o||!o.classList.contains(k)})}
function textos(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),a=[],n;while(n=w.nextNode())if(n.nodeValue.trim()&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('svg')))a.push(n);return a}
var NS='http://www.w3.org/2000/svg';
function livroIco(){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
 s.innerHTML='<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>';return s}
var item=null,view=null,mainEl=null,on=false,antes=null,cls=[],rotEl=null;
function rotula(){if(!item)return;var lb=UI[L()].item;
 if(rotEl&&item.contains(rotEl)){if(rotEl.textContent!==lb)rotEl.textContent=lb}else{var tx=textos(item);if(tx.length&&tx[tx.length-1].nodeValue!==lb)tx[tx.length-1].nodeValue=lb}
 if(item.getAttribute('aria-label')!==lb){item.setAttribute('aria-label',lb);item.setAttribute('title',lb)}}
function criaItem(ref,bs){
 var c=ref.cloneNode(true),act=ativo(bs),ac=act?classesAtivas(act,bs):[];
 [c].concat([].slice.call(c.querySelectorAll('*'))).forEach(function(e){
  [].slice.call(e.attributes).forEach(function(a){if(/^(id|for|href|on[a-z]+|aria-(pressed|selected|current|expanded|controls|checked)|data-.*|tabindex|x-.*|v-.*|[@:#].*)$/.test(a.name))e.removeAttribute(a.name)});
  if(typeof e.className==='string'&&e.className&&e===c)e.className=e.className.split(/\s+/).filter(function(k){return !ACT.test(k)&&(ref===act?ac.indexOf(k)<0:true)}).join(' ')});
 c.classList.add('sb-item');if(c.tagName==='BUTTON')c.type='button';else{c.setAttribute('role','button');c.setAttribute('tabindex','0')}
 var sv=c.querySelector('svg'),tx=textos(c),m=livroIco();
 if(sv){['width','height','class','style','stroke-width'].forEach(function(k){var v=sv.getAttribute(k);if(v)m.setAttribute(k,v)});var os=ref.querySelector('svg'),rr=os&&os.getBoundingClientRect();if(rr&&rr.width){m.style.width=rr.width+'px';m.style.height=rr.height+'px'}
  sv.parentNode.replaceChild(m,sv);[].slice.call(c.querySelectorAll('svg')).forEach(function(o){if(o!==m)o.parentNode.removeChild(o)});tx.slice(0,-1).forEach(function(n){n.nodeValue=''})}
 else if(tx.length>1){var ic=tx[0],ip=ic.parentNode;m.style.width='1.15em';m.style.height='1.15em';m.style.verticalAlign='-.2em';if(ip!==c&&textos(ip).length===1){ip.textContent='';ip.appendChild(m)}else{ip.insertBefore(m,ic);ic.nodeValue=''}tx.slice(1,-1).forEach(function(n){n.nodeValue=''})}
 else if(!tx.length){m.style.width='1.3em';m.style.height='1.3em';c.appendChild(m)}
 item=c;var tl=textos(c);if(tl.length){var pe=tl[tl.length-1].parentNode;if(pe!==c&&!pe.querySelector('svg'))rotEl=pe}rotula();
 c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();abre()});
 c.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&c.tagName!=='BUTTON'){e.preventDefault();abre()}});
 ['pointerdown','mousedown','touchstart'].forEach(function(tp){c.addEventListener(tp,function(e){e.stopPropagation()},{passive:true})});
 return c}
function principal(){if(P.main){var m=document.querySelector(P.main);if(m)return m}var t=document.querySelector('.trilho-main');if(t)return t;
 var ms=[].slice.call(document.querySelectorAll('main')).filter(vis);ms.sort(function(a,b){return b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height});return ms[0]||null}
function rolador(el){for(var e=el;e&&e!==document.body;e=e.parentElement){var o=getComputedStyle(e).overflowY;if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight)return e}return el}
function desenha(){if(view){view.innerHTML=telaHTML();view.setAttribute('data-l',L())}}
function esconde(ch){if(ch===view||ch.nodeType!==1||ch.tagName==='SCRIPT'||ch.tagName==='STYLE')return;if(!ch.hasAttribute('data-sb-d'))ch.setAttribute('data-sb-d',ch.style.getPropertyValue('display')||'');ch.style.setProperty('display','none','important')}
function abre(){
 if(P.modo==='atalho'){var o=document.querySelector(P.botao);if(o)o.click();var bs0=itens();if(!antes&&item&&item.isConnected){antes=ativo(bs0);cls=antes?classesAtivas(antes,bs0):[]}if(antes&&antes!==item){cls.forEach(function(k){antes.classList.remove(k)});antes.removeAttribute('aria-current')}if(item&&item.isConnected){cls.forEach(function(k){item.classList.add(k)});item.setAttribute('aria-current','page')}on=true;return}
 mainEl=principal();if(!mainEl)return;
 if(!view){view=document.createElement('section');view.className='sb-view sb-bloco';view.setAttribute('aria-label',UI[L()].item)}
 if(view.parentNode!==mainEl)mainEl.appendChild(view);desenha();
 [].slice.call(mainEl.children).forEach(esconde);view.hidden=false;on=true;
 var bs=itens();if(!antes&&item&&item.isConnected){antes=ativo(bs);cls=antes?classesAtivas(antes,bs):[]}
 if(antes){cls.forEach(function(k){antes.classList.remove(k)});antes.removeAttribute('aria-current')}
 if(item&&item.isConnected){cls.forEach(function(k){item.classList.add(k)});item.setAttribute('aria-current','page')}
 var r=rolador(mainEl);try{r.scrollTop=0}catch(e){}
}
function fecha(volta){if(!on)return;on=false;if(view)view.hidden=true;
 if(mainEl)[].slice.call(mainEl.querySelectorAll('[data-sb-d]')).forEach(function(ch){var d=ch.getAttribute('data-sb-d');ch.style.removeProperty('display');if(d)ch.style.display=d;ch.removeAttribute('data-sb-d')});
 cls.forEach(function(k){item.classList.remove(k)});item.removeAttribute('aria-current');
 var a=antes,c=cls;antes=null;cls=[];
 if(volta&&a){c.forEach(function(k){a.classList.add(k)});a.setAttribute('aria-current','page')}
 else setTimeout(function(){var bs=itens();if(a&&!bs.some(ehAtivo)&&!ativo(bs)){c.forEach(function(k){a.classList.add(k)})}},80)}
function novo(){
 var tent=0;
 function poe(){if(item&&item.isConnected)return true;var bs=itens();if(!bs.length)return false;var ref=bs[bs.length-1];if(item){ref.parentNode.insertBefore(item,ref.nextSibling);rotula()}else ref.parentNode.insertBefore(criaItem(ref,bs),ref.nextSibling);return true}
 function tenta(){if(!poe()&&tent++<20)setTimeout(tenta,250)}
 tenta();setTimeout(poe,1500);setTimeout(poe,4000);
 document.addEventListener('click',function(e){if(!on)return;var b=e.target.closest&&e.target.closest('button,a,[role=tab],[role=button]');if(!b||b===item||item.contains(b))return;
  var r=trilho();if(r&&r.contains(b)&&!protegido(b))fecha(false)},true);
 new MutationObserver(function(ms){if(item&&!item.isConnected)poe();if(item&&item.isConnected)rotula();if(!on||!mainEl)return;if(!mainEl.isConnected){mainEl=principal();if(!mainEl)return}if(view.parentNode!==mainEl)mainEl.appendChild(view);if(view.hidden)view.hidden=false;[].slice.call(mainEl.children).forEach(function(ch){if(ch!==view&&ch.style.getPropertyValue('display')!=='none')esconde(ch)})}).observe(document.body,{childList:true,subtree:true});
 var lu=L();function troca(){if(L()===lu)return;lu=L();rotula();if(on)desenha();if(view)view.setAttribute('aria-label',UI[L()].item)}
 new MutationObserver(troca).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});setInterval(troca,1000);
}
function go(){if(P.modo==='existente')existente();else{if(P.modo==='atalho'){var o=document.querySelector(P.botao);if(o)o.style.setProperty('display','none','important')}novo()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(go,60)});else setTimeout(go,60);
})();
"""


def dados_index():
    s = open(os.path.join(RAIZ, "index.html"), encoding="utf-8").read()
    i = s.index("const DATA = ") + len("const DATA = ")
    d, _ = json.JSONDecoder().raw_decode(s[i:])
    return d


def main(alvos):
    cfg = json.load(open(os.path.join(RAIZ, "tools", "sobre.json"), encoding="utf-8"))["apps"]
    sites = {os.path.basename(p["arquivo"])[:-5]: p["caminho"] for p in json.load(open(os.path.join(RAIZ, "sites.json"), encoding="utf-8"))["paginas"]}
    works = dados_index()["works"]
    nomes = alvos or [f"apps/{k}.html" for k in cfg]
    for f in nomes:
        k = os.path.basename(f)[:-5]
        if k not in cfg:
            print("sem entrada em sobre.json:", f); continue
        c = cfg[k]
        cam = sites.get(k, "")
        w = next((x for x in works if cam and x["url"].rstrip("/").endswith(cam)), None)
        p = {kk: vv for kk, vv in c.items()}
        if w:
            p["obra"] = {"nome": w["name"], "plaq": w.get("plaq"), "desc": w.get("desc")}
        js = JS.replace("__P__", json.dumps(p, ensure_ascii=False)).replace("__UI__", json.dumps(UI, ensure_ascii=False))
        js = js.replace("</", "<\\/")
        bloco = f"{INI}<script>{js}</script>{FIM}"
        path = os.path.join(RAIZ, f)
        s = open(path, encoding="utf-8").read()
        s = re.sub(re.escape(INI) + r".*?" + re.escape(FIM), "", s, flags=re.S)
        g = s.find("<!-- galeria:inicio -->")
        j = g if g >= 0 else s.rfind("</body>")
        assert j >= 0, f
        s = s[:j] + bloco + s[j:]
        open(path, "w", encoding="utf-8").write(s)
        print(k, c["modo"], "obra" if w else "SEM OBRA")


if __name__ == "__main__":
    main(sys.argv[1:])
