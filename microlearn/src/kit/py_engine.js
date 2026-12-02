/* Py.Micro engine: real CPython in the browser (Pyodide, loaded on demand from the CDN only when the learner runs edited code).
   Lesson steps ship with results computed at build time by the same harness, so lessons open instantly and work offline.
   Scene API identical to the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const W={run:['Run','Rodar','Ejecutar'],reset:['Reset','Recomeçar','Reiniciar'],out:['Output','Saída','Salida'],vars:['Variables','Variáveis','Variables'],
 step:['Step','Passo','Paso'],of:['of','de','de'],inputs:['Input lines (one per line)','Entradas (uma por linha)','Entradas (una por línea)'],
 loading:['Starting Python (about 10 MB, only the first time)…','Iniciando o Python (cerca de 10 MB, só na primeira vez)…','Iniciando Python (unos 10 MB, solo la primera vez)…'],
 running:['Running…','Rodando…','Ejecutando…'],edited:['Code changed: press Run to see the new result.','Código alterado: aperte Rodar para ver o novo resultado.','Código cambiado: pulsa Ejecutar para ver el nuevo resultado.'],
 offline:['Python could not be loaded (no connection?). The lesson examples still work.','Não foi possível carregar o Python (sem conexão?). Os exemplos das lições continuam funcionando.','No se pudo cargar Python (¿sin conexión?). Los ejemplos de las lecciones siguen funcionando.'],
 noout:['(no output)','(sem saída)','(sin salida)'],line:['line','linha','línea'],steps:['steps','passos','pasos'],trace:['Step by step','Passo a passo','Paso a paso'],
 prev:['Previous step','Passo anterior','Paso anterior'],next:['Next step','Próximo passo','Siguiente paso'],call:['in','em','en']};
const L=k=>T(W[k]);
const TIPS={NameError:['A name is used before it exists: check spelling and that the variable was assigned first.','Um nome foi usado antes de existir: confira a grafia e se a variável recebeu valor antes.','Se usa un nombre antes de que exista: revisa la ortografía y que la variable tenga valor antes.'],
 SyntaxError:['Python could not read this line: look for a missing colon, quote or parenthesis.','O Python não conseguiu ler esta linha: procure dois-pontos, aspas ou parênteses faltando.','Python no pudo leer esta línea: busca dos puntos, comillas o paréntesis que falten.'],
 IndentationError:['The indentation is off: blocks after a colon must be indented the same way (4 spaces).','A indentação está errada: os blocos depois dos dois-pontos precisam do mesmo recuo (4 espaços).','La sangría está mal: los bloques tras los dos puntos necesitan la misma sangría (4 espacios).'],
 TypeError:['Two values of types that do not combine, e.g. text + number. Convert with int() or str().','Dois valores de tipos que não combinam, ex. texto + número. Converta com int() ou str().','Dos valores de tipos que no combinan, p. ej. texto + número. Convierte con int() o str().'],
 ZeroDivisionError:['Division by zero is not defined.','Divisão por zero não é definida.','La división por cero no está definida.'],
 ValueError:['The value has the right type but a wrong content, e.g. int("abc").','O valor tem o tipo certo mas conteúdo errado, ex. int("abc").','El valor tiene el tipo correcto pero contenido erróneo, p. ej. int("abc").'],
 IndexError:['The position does not exist in the list: positions go from 0 to len-1.','A posição não existe na lista: as posições vão de 0 a len-1.','La posición no existe en la lista: van de 0 a len-1.'],
 KeyError:['That key is not in the dictionary. Use .get() or check with in.','Essa chave não está no dicionário. Use .get() ou confira com in.','Esa clave no está en el diccionario. Usa .get() o comprueba con in.'],
 EOFError:['The program asked for more input() than the input lines you gave.','O programa pediu mais input() do que as entradas fornecidas.','El programa pidió más input() que las entradas dadas.'],
 TimeoutError:['Stopped after too many steps: probably a loop that never ends.','Parado depois de passos demais: provavelmente um laço que nunca termina.','Detenido tras demasiados pasos: probablemente un bucle que nunca termina.'],
 AttributeError:['That value has no such method or attribute: check the name and the type.','Esse valor não tem esse método ou atributo: confira o nome e o tipo.','Ese valor no tiene ese método o atributo: revisa el nombre y el tipo.'],
 RecursionError:['The function called itself too many times: check the base case.','A função chamou a si mesma vezes demais: confira o caso base.','La función se llamó a sí misma demasiadas veces: revisa el caso base.']};
/* ---------- syntax highlight ---------- */
const KW=new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const BI=new Set('print input len range int float str list dict set tuple sum min max abs round sorted enumerate zip type isinstance open map filter any all reversed'.split(' '));
function hl(code){let o='',i=0;const s=String(code);
 while(i<s.length){const c=s[i];
  if(c==='#'){let j=s.indexOf('\n',i);if(j<0)j=s.length;o+='<i class="c">'+esc(s.slice(i,j))+'</i>';i=j;continue}
  if(c==='"'||c==="'"){const q=s.startsWith(c.repeat(3),i)?c.repeat(3):c;let j=i+q.length;while(j<s.length&&!s.startsWith(q,j)){if(s[j]==='\\')j++;if(q.length===1&&s[j]==='\n')break;j++}j=Math.min(s.length,j+q.length);
   let k=i;while(k>0&&/[fFrRbB]/.test(s[k-1]))k--;o=o.slice(0,o.length-(i-k));o+='<i class="s">'+esc(s.slice(k,j))+'</i>';i=j;continue}
  if(/[0-9]/.test(c)&&!/[A-Za-z_]/.test(s[i-1]||'')){const m=s.slice(i).match(/^[0-9][0-9_.]*/)[0];o+='<i class="n">'+m+'</i>';i+=m.length;continue}
  if(/[A-Za-z_]/.test(c)){const m=s.slice(i).match(/^[A-Za-z_][A-Za-z_0-9]*/)[0];const after=s.slice(i+m.length).match(/^\s*\(/);
   o+=KW.has(m)?'<i class="k">'+m+'</i>':BI.has(m)&&after?'<i class="b">'+m+'</i>':after?'<i class="f">'+m+'</i>':m;i+=m.length;continue}
  o+=esc(c);i++}
 return o+'\n'}
/* ---------- Python runtime (on demand) ---------- */
const PYV='314.0.8',BASE='https://cdn.jsdelivr.net/npm/pyodide@'+PYV+'/';let PY=null;
function python(){if(PY)return PY;
 PY=new Promise((ok,no)=>{const go=()=>window.loadPyodide({indexURL:BASE,stdout:()=>{},stderr:()=>{}}).then(py=>{py.runPython(window.__PY_HARNESS||'');ok(py)},no);
  if(window.loadPyodide)return go();const s=document.createElement('script');s.src=BASE+'pyodide.js';s.onload=go;s.onerror=()=>no(new Error('load'));document.head.appendChild(s)});
 PY.catch(()=>{PY=null});return PY}
function runPy(code,inputs,trace){return python().then(py=>{const f=py.globals.get('__micro_run');const r=f(code,py.toPy(inputs||[]),!!trace);f.destroy&&f.destroy();return JSON.parse(r)})}
/* ---------- rendering ---------- */
function errHTML(e){if(!e)return'';const tip=TIPS[e.type];return '<div class="py-err"><b>'+esc(e.type)+'</b>'+(e.line?' · '+L('line')+' '+e.line:'')+'<div>'+esc(e.msg)+'</div>'+(tip?'<p>'+esc(T(tip))+'</p>':'')+'</div>'}
function varsHTML(st){return (st||[]).map(([fn,v])=>'<div class="py-frame"><small>'+(fn==='<module>'?'global':esc(L('call'))+' '+esc(fn)+'()')+'</small>'+(Object.keys(v).length?'<table>'+Object.entries(v).map(([k,x])=>'<tr><td>'+esc(k)+'</td><td>'+esc(x)+'</td></tr>').join('')+'</table>':'<em>—</em>')+'</div>').join('')}
function computeStates(l){return l.steps.map(()=>({}))}
function Scene(el){
 el.innerHTML='<div class="py"><div class="py-left"><div class="py-ed"><div class="py-gut" aria-hidden="true"></div><div class="py-code"><pre class="py-hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code"></textarea></div></div>'+
  '<div class="py-bar"><button type="button" class="btn small" data-a="run">▶ '+'</button><button type="button" class="btn small ghost" data-a="reset"></button><span class="py-msg" aria-live="polite"></span></div>'+
  '<label class="py-in" hidden><small></small><textarea rows="2" spellcheck="false"></textarea></label></div>'+
  '<div class="py-right"><div class="py-out"><small class="py-ot"></small><pre></pre><div class="py-e"></div></div><div class="py-tr" hidden><div class="py-trbar"><button type="button" class="btn small ghost" data-a="prev" aria-label="">◀</button><input type="range" min="0" value="0" aria-label=""><button type="button" class="btn small ghost" data-a="next" aria-label="">▶</button><span></span></div><div class="py-vars"></div></div></div></div>';
 const q=s=>el.querySelector(s),ta=q('.py-code textarea'),pre=q('.py-hl'),gut=q('.py-gut'),outP=q('.py-out pre'),errB=q('.py-e'),msg=q('.py-msg'),inL=q('.py-in'),inT=q('.py-in textarea'),trB=q('.py-tr'),rng=q('.py-tr input'),trS=q('.py-trbar span'),varB=q('.py-vars');
 const api={l:null,k:0,timer:null,_pl:false,paused:false,cur:null,res:null,orig:'',origIn:[],ti:0};
 ['keydown','keyup','keypress'].forEach(t=>{ta.addEventListener(t,e=>e.stopPropagation());inT.addEventListener(t,e=>e.stopPropagation())});
 ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('    ',s,ta.selectionEnd,'end');paint()}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}
  if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey){const s=ta.selectionStart,ln=ta.value.slice(0,s).split('\n').pop(),ind=(ln.match(/^\s*/)||[''])[0]+(/:\s*$/.test(ln)?'    ':'');if(ind){e.preventDefault();ta.setRangeText('\n'+ind,s,ta.selectionEnd,'end');paint()}}});
 function paint(hlLine){pre.innerHTML=hl(ta.value);const n=ta.value.split('\n').length;gut.innerHTML=Array.from({length:n},(_,i)=>'<span'+(hlLine===i+1?' class="on"':'')+'>'+(i+1)+'</span>').join('');
  pre.querySelectorAll('.cur').forEach(x=>x.remove());if(hlLine){const b=document.createElement('span');b.className='cur';b.style.top='calc('+(hlLine-1)+' * var(--lh))';pre.appendChild(b)}
  ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight,120)+'px'}
 ta.addEventListener('input',()=>{stop();paint();if(api.res){msg.textContent=L('edited');msg.className='py-msg warn'}});
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 const later=(f,ms)=>{const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}f()};api.timer=setTimeout(go,ms)};
 function showRes(r,anim){api.res=r;outP.textContent='';errB.innerHTML='';const o=r.out||'';
  if(r.trace&&r.trace.length){trB.hidden=false;rng.max=r.trace.length-1;setTi(anim?0:r.trace.length-1);if(anim){api._pl=true;const go=()=>{if(api.ti<r.trace.length-1){setTi(api.ti+1);later(go,520)}else{api._pl=false;finish()}};later(go,520)}else finish();return}
  trB.hidden=true;paint();
  if(anim&&o){api._pl=true;let i=0;const go=()=>{i=Math.min(o.length,i+Math.max(2,Math.ceil(o.length/40)));outP.textContent=o.slice(0,i);if(i<o.length)later(go,30);else{api._pl=false;finish()}};later(go,120)}else finish();
  function finish(){outP.textContent=o||(r.err?'':L('noout'));errB.innerHTML=errHTML(r.err);if(r.trace&&r.trace.length)setTi(api.ti);}}
 function setTi(i){const r=api.res;if(!r||!r.trace)return;api.ti=Math.max(0,Math.min(r.trace.length-1,i));const s=r.trace[api.ti];rng.value=api.ti;
  trS.textContent=L('step')+' '+(api.ti+1)+' '+L('of')+' '+r.trace.length+' · '+L('line')+' '+s.l;varB.innerHTML=varsHTML(s.s);
  outP.textContent=(r.out||'').slice(0,api.ti===r.trace.length-1?undefined:s.o);paint(s.l);if(api.ti===r.trace.length-1)errB.innerHTML=errHTML(r.err)}
 rng.addEventListener('input',()=>{stop();setTi(+rng.value)});
 q('[data-a="prev"]').onclick=()=>{stop();setTi(api.ti-1)};q('[data-a="next"]').onclick=()=>{stop();setTi(api.ti+1)};
 function inputs(){return inL.hidden?api.origIn:inT.value.split('\n').filter((x,i,a)=>i<a.length-1||x!=='')}
 function run(){stop();const code=ta.value,ins=inputs(),tr=!!(api.cur&&api.cur.trace);
  if(code===api.orig&&JSON.stringify(ins)===JSON.stringify(api.origIn)&&api.pre){msg.textContent='';showRes(api.pre,true);return}
  msg.className='py-msg';msg.textContent=PY?L('running'):L('loading');
  runPy(code,ins,tr).then(r=>{msg.textContent=r.steps?r.steps.toLocaleString()+' '+L('steps'):'';showRes(r,false)},()=>{msg.className='py-msg warn';msg.textContent=L('offline')})}
 q('[data-a="run"]').onclick=run;q('[data-a="reset"]').onclick=()=>{stop();load(api.cur,false)};
 function labels(){q('[data-a="run"]').textContent='▶ '+L('run');q('[data-a="reset"]').textContent=L('reset');q('.py-ot').textContent=L('out');q('.py-in small').textContent=L('inputs');
  q('[data-a="prev"]').setAttribute('aria-label',L('prev'));q('[data-a="next"]').setAttribute('aria-label',L('next'));rng.setAttribute('aria-label',L('trace'))}
 function load(v,anim){labels();api.cur=v;const code=T(v.code);api.orig=code;api.origIn=(Array.isArray(v.inputs)&&Array.isArray(v.inputs[0])?T(v.inputs):v.inputs)||[];
  inL.hidden=!api.origIn.length&&!v.askInputs;inT.value=api.origIn.join('\n');msg.textContent='';msg.className='py-msg';
  api.pre=v.res?(Array.isArray(v.res)?v.res[LI]||v.res[0]:v.res):null;api.res=null;outP.textContent='';errB.innerHTML='';trB.hidden=true;
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(anim&&!red){ta.value='';paint();api._pl=true;let i=0;const go=()=>{i=Math.min(code.length,i+3);ta.value=code.slice(0,i);paint();if(i<code.length)later(go,16);else{api._pl=false;if(api.pre){api._pl=true;later(()=>{api._pl=false;showRes(api.pre,true)},250)}}};go()}
  else{ta.value=code;paint();if(api.pre)showRes(api.pre,false)}}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{stop();api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v&&api.l.steps[j].v.code))j--;const v=Object.assign({},api.l.v||{},(api.l.steps[j]||{}).v||{});if(v.code!=null)load(v,anim)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.l)api.show(api.k,false)};
 api.lab=v=>{api.l=null;load(v,false)};
 return api}
function legendHTML(){return '<span>'+esc(['Real Python 3 runs in your browser. Edit the code and press Run (Ctrl+Enter).','Python 3 de verdade roda no seu navegador. Edite o código e aperte Rodar (Ctrl+Enter).','Python 3 real se ejecuta en tu navegador. Edita el código y pulsa Ejecutar (Ctrl+Enter).'][LI])+'</span>'}
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="py-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage py-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(Object.assign({askInputs:true},ex[i]))};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,_:{hl,runPy}};
})();
