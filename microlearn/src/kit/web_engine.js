/* Web.Micro engine: HTML/CSS/JavaScript editor with a live preview (sandboxed iframe) and a console.
   Each lesson step carries code (html/css/js); steps inherit the previous step's code. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const LBL={html:'HTML',css:'CSS',js:'JS',preview:['Preview','Prévia','Vista previa'],console:['Console','Console','Consola'],run:['Run','Rodar','Ejecutar'],reset:['Reset','Restaurar','Restaurar'],
 edit:['Edit the code: the preview updates as you type.','Edite o código: a prévia muda enquanto você digita.','Edita el código: la vista previa cambia mientras escribes.'],empty:['(nothing logged yet)','(nada no console ainda)','(nada en la consola todavía)'],
 changed:['changed in this step','mudou neste passo','cambió en este paso']};
const L=k=>T(LBL[k]);
let UID=0;const FRAMES={};
addEventListener('message',e=>{const d=e.data;if(!d||!d.__web||!FRAMES[d.__web])return;FRAMES[d.__web](d)});
/* code that runs inside the preview: console bridge, storage shim, fake API for fetch('/api/...') */
function boot(id,api){return '<script>(function(){var ID='+JSON.stringify(id)+',P=parent;function s(v){try{if(typeof v==="string")return v;if(v instanceof Error)return v.name+": "+v.message;if(v instanceof Element)return "<"+v.tagName.toLowerCase()+(v.id?"#"+v.id:"")+">";return JSON.stringify(v)}catch(e){return String(v)}}'+
 '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){var a=[].slice.call(arguments).map(s);P.postMessage({__web:ID,t:k,m:a.join(" ")},"*");try{o.apply(console,arguments)}catch(e){}}});'+
 'addEventListener("error",function(e){P.postMessage({__web:ID,t:"error",m:(e.message||"Error")+(e.lineno?" (line "+e.lineno+")":"")},"*")});'+
 'addEventListener("unhandledrejection",function(e){P.postMessage({__web:ID,t:"error",m:"Uncaught (in promise) "+s(e.reason)},"*")});'+
 'try{localStorage.getItem("x")}catch(e){var M={};Object.defineProperty(window,"localStorage",{value:{getItem:function(k){return k in M?M[k]:null},setItem:function(k,v){M[k]=String(v)},removeItem:function(k){delete M[k]},clear:function(){M={}},key:function(i){return Object.keys(M)[i]||null},get length(){return Object.keys(M).length}}})}'+
 'var API='+JSON.stringify(api||{})+',F=window.fetch;window.fetch=function(u,o){var k=String(u).replace(/^.*?\\/api\\//,"/api/");if(/^\\/api\\//.test(k)){return new Promise(function(r,j){setTimeout(function(){if(!(k in API)){r(new Response(JSON.stringify({error:"not found"}),{status:404,headers:{"Content-Type":"application/json"}}));return}r(new Response(JSON.stringify(API[k]),{status:200,headers:{"Content-Type":"application/json"}}))},350)})}return F?F(u,o):Promise.reject(new Error("offline"))};'+
 '})();<\/script>'}
function doc(code,id,api,dark){return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+boot(id,api)+
 '<style>html{color-scheme:'+(dark?'dark':'light')+'}body{font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;margin:16px}'+(code.css||'')+'</style></head><body>'+(code.html||'')+
 (code.js?'<script>'+code.js.replace(/<\/script/gi,'<\\/script')+'<\/script>':'')+'</body></html>'}
/* tiny highlighter for the read-only code view used by the hero card */
function hl(src,lang){let s=esc(src);
 if(lang==='html')return s.replace(/(&lt;\/?)([a-z0-9-]+)/gi,'$1<b class="w-t">$2</b>').replace(/([a-z-]+)=(&quot;[^&]*?&quot;)/gi,'<i class="w-a">$1</i>=<i class="w-s">$2</i>');
 if(lang==='css')return s.replace(/([^{}\n]+)\{/g,'<b class="w-t">$1</b>{').replace(/([a-z-]+):/g,'<i class="w-a">$1</i>:');
 return s.replace(/(\/\/[^\n]*)/g,'<i class="w-c">$1</i>').replace(/\b(const|let|var|function|return|if|else|for|while|of|in|new|async|await|true|false|null)\b/g,'<b class="w-t">$1</b>').replace(/(&quot;[^&\n]*?&quot;|'[^'\n]*?'|`[^`]*?`)/g,'<i class="w-s">$1</i>')}
function computeStates(l){let cur={html:'',css:'',js:'',api:null};return l.steps.map(st=>{const v=Object.assign({},l.v||{},st.v||{});const prev=Object.assign({},cur);['html','css','js','api'].forEach(k=>{if(v[k]!=null)cur[k]=v[k]});
 const m={};['html','css','js'].forEach(k=>{if(cur[k]!==prev[k]&&prev[k]!=='')m[k]=1});return{m,code:{html:cur.html,css:cur.css,js:cur.js},api:cur.api,tab:v.tab||(m.js?'js':m.css?'css':'html'),v}})}
function Scene(el,opts){opts=opts||{};
 const id='w'+(++UID);
 el.innerHTML='<div class="web"><div class="web-ed"><div class="web-tabs" role="tablist"></div><textarea class="web-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="code"></textarea><pre class="web-ro" aria-hidden="true"></pre></div>'+
  '<div class="web-out"><div class="web-bar"><span>'+L('preview')+'</span><button type="button" class="web-run">↻ '+L('run')+'</button></div><iframe class="web-frame" sandbox="allow-scripts allow-forms" title="preview"></iframe><div class="web-con"><small>'+L('console')+'</small><div class="web-log"></div></div></div></div>';
 const tabsEl=el.querySelector('.web-tabs'),ta=el.querySelector('.web-code'),ro=el.querySelector('.web-ro'),fr=el.querySelector('.web-frame'),log=el.querySelector('.web-log');
 const api={l:null,k:0,S:[],code:{html:'',css:'',js:''},tab:'html',apiData:null,_pl:false,paused:false,timer:null};
 FRAMES[id]=d=>{const row=document.createElement('div');row.className='web-l '+d.t;row.textContent=d.m;if(log.firstChild&&log.firstChild.classList.contains('web-empty'))log.innerHTML='';log.appendChild(row);log.scrollTop=1e9};
 const dark=()=>document.documentElement.getAttribute('data-theme')==='dark';
 let rt=null;const run=()=>{log.innerHTML='<div class="web-empty">'+esc(L('empty'))+'</div>';fr.srcdoc=doc(api.code,id,api.apiData,dark()&&!/background/.test(api.code.css))};
 const sched=()=>{clearTimeout(rt);rt=setTimeout(run,350)};
 const tabs=()=>{const st=api.S[api.k]||{m:{}};tabsEl.innerHTML=['html','css','js'].filter(k=>k==='html'||api.code[k]||(opts.lab)).map(k=>'<button type="button" role="tab" aria-selected="'+(api.tab===k)+'" data-t="'+k+'">'+L(k)+(st.m&&st.m[k]?'<i title="'+esc(L('changed'))+'"></i>':'')+'</button>').join('');
  tabsEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{api.stopType();api.tab=b.dataset.t;tabs();fill()})};
 const fill=()=>{ta.value=api.code[api.tab]||'';ro.innerHTML=hl(ta.value,api.tab)};
 ta.addEventListener('input',()=>{api.stopType();api.code[api.tab]=ta.value;ro.innerHTML=hl(ta.value,api.tab);if(opts.onChange)opts.onChange(api.code);sched()});
 ta.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'))}e.stopPropagation()});
 ['keyup','keypress'].forEach(k=>ta.addEventListener(k,e=>e.stopPropagation()));
 el.querySelector('.web-run').onclick=run;
 api.stopType=()=>{clearTimeout(api.timer);if(api._pl){api._pl=false;api.code[api.tab]=api.full;fill();run()}};
 api.load=l=>{api.l=l;api.S=computeStates(l)};
 api.setCode=(c,a)=>{api.code={html:c.html||'',css:c.css||'',js:c.js||''};api.apiData=a||null;if(!api.code[api.tab])api.tab='html';tabs();fill();run()};
 api.show=(k,anim)=>{clearTimeout(api.timer);api._pl=false;api.k=k;const st=api.S[k];if(!st)return;api.apiData=st.api;api.tab=st.tab;
  const prevCode=k>0?api.S[k-1].code:{html:'',css:'',js:''};api.code=Object.assign({},st.code);tabs();
  const full=st.code[api.tab]||'',old=prevCode[api.tab]||'';
  let p=0;while(p<old.length&&p<full.length&&old[p]===full[p])p++;
  const typeIt=anim&&!st.v.still&&full.length-p>0&&full.length-p<700&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!typeIt){fill();run();return}
  api.full=full;api._pl=true;api.paused=false;let i=p;api.code[api.tab]=full.slice(0,p);fill();
  const step=()=>{if(api.paused)return;i=Math.min(full.length,i+Math.max(1,Math.round((full.length-p)/90)));api.code[api.tab]=full.slice(0,i);ta.value=api.code[api.tab];ro.innerHTML=hl(ta.value,api.tab);
   if(i<full.length)api.timer=setTimeout(step,16);else{api._pl=false;run()}};
  api.timer=setTimeout(step,250)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;api.timer=setTimeout(()=>api.show(api.k,false),10)}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>run();
 return api}
function legendHTML(){return '<span>✎ '+esc(L('edit'))+'</span>'}
/* ---------- lab ---------- */
function lab(box,C){
 const tpl=C.data||{};const keys=Object.keys(tpl);let cur=C.store.get('lab',null)||tpl[keys[0]].code;
 box.innerHTML='<div class="web-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+keys.map(k=>'<button type="button" class="chip" data-k="'+k+'">'+esc(C.L(tpl[k].name))+'</button>').join('')+
  '<button type="button" class="btn small ghost" data-a="reset">'+esc(C.t('lab_reset'))+'</button></div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage web-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'),{lab:1,onChange:c=>C.store.set('lab',c)});
 const use=k=>{const t=tpl[k];scn.setCode(t.code,t.api);C.store.set('lab',t.code)};
 box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>use(b.dataset.k));
 box.querySelector('[data-a="reset"]').onclick=()=>use(keys[0]);
 scn.setCode(cur,(tpl[keys.find(k=>tpl[k].api)]||{}).api);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,doc};
})();
