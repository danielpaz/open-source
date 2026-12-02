/* API.Micro engine: a simulated HTTP API (the Café Aroma API) that answers real-looking requests. The learner writes the request
   as a raw HTTP message (method + path, headers, blank line, body) and sees the raw response, a client ⇄ server wire and the
   server's state. Everything is simulated in the page. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const W={req:['Request','Requisição','Petición'],res:['Response','Resposta','Respuesta'],send:['Send','Enviar','Enviar'],reset:['Reset','Recomeçar','Reiniciar'],
 client:['Client','Cliente','Cliente'],server:['API server','Servidor da API','Servidor de la API'],app:['Your app','Seu app','Tu app'],
 nores:['Press Send (Ctrl+Enter) to call the API.','Aperte Enviar (Ctrl+Enter) para chamar a API.','Pulsa Enviar (Ctrl+Enter) para llamar a la API.'],
 state:['Server state','Estado do servidor','Estado del servidor'],orders:['orders','pedidos','pedidos'],none:['none','nenhum','ninguno'],
 hooks:['webhooks','webhooks','webhooks'],tokens:['tokens','tokens','tokens'],rate:['rate limit','limite de taxa','límite de tasa'],left:['left','restantes','restantes'],
 later:['later','depois','después'],blocked:['blocked by the browser (CORS)','bloqueada pelo navegador (CORS)','bloqueada por el navegador (CORS)'],
 pre:['preflight','preflight','preflight'],hist:['Exchanges','Trocas','Intercambios'],edited:['Edited: press Send to call the API with your version.','Editado: aperte Enviar para chamar a API com a sua versão.','Editado: pulsa Enviar para llamar a la API con tu versión.'],
 bad:['The first line must be: METHOD /path (e.g. GET /v1/menu)','A primeira linha deve ser: MÉTODO /caminho (ex. GET /v1/menu)','La primera línea debe ser: MÉTODO /ruta (p. ej. GET /v1/menu)']};
const L=k=>T(W[k]);
const clone=o=>JSON.parse(JSON.stringify(o));
const REASON={200:'OK',201:'Created',202:'Accepted',204:'No Content',301:'Moved Permanently',304:'Not Modified',400:'Bad Request',401:'Unauthorized',403:'Forbidden',404:'Not Found',405:'Method Not Allowed',
 409:'Conflict',415:'Unsupported Media Type',422:'Unprocessable Content',429:'Too Many Requests',500:'Internal Server Error',503:'Service Unavailable'};
const MENU=[{id:1,name:'Espresso',price:2.5,category:'coffee'},{id:2,name:'Latte',price:4,category:'coffee'},{id:3,name:'Cappuccino',price:3.8,category:'coffee'},{id:4,name:'Mocha',price:4.5,category:'coffee'},
 {id:5,name:'Green tea',price:3,category:'tea'},{id:6,name:'Croissant',price:3.2,category:'food'},{id:7,name:'Cheesecake',price:5,category:'food'},{id:8,name:'Orange juice',price:4.2,category:'juice'}];
const USERS={ana:{pw:'latte',role:'customer'},admin:{pw:'espresso',role:'admin'}};
const STATUS=['received','preparing','ready','delivered','cancelled'];
const SITE='https://cafe-aroma.example';
/* ---------- JSON formatting and highlighting ---------- */
const cj=x=>JSON.stringify(x).replace(/,"/g,', "').replace(/":/g,'": ').replace(/,(?=[\d\-\[{tfn])/g,', ');
function fmt(v,ind){ind=ind||'';if(Array.isArray(v)){if(!v.length)return'[]';return'[\n'+v.map(x=>ind+'  '+(x&&typeof x==='object'?cj(x):JSON.stringify(x))).join(',\n')+'\n'+ind+']'}
 if(v&&typeof v==='object'){const k=Object.keys(v);if(!k.length)return'{}';return'{\n'+k.map(n=>ind+'  '+JSON.stringify(n)+': '+fmt(v[n],ind+'  ')).join(',\n')+'\n'+ind+'}'}return JSON.stringify(v)}
const hlJ=s=>esc(s).replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g,(m,str,col,kw,num)=>str?(col?'<span class="k">'+str+'</span>'+col:'<span class="s">'+str+'</span>'):kw?'<span class="b">'+kw+'</span>':'<span class="n">'+num+'</span>');
const cls=s=>s>=500?'s5':s>=400?'s4':s>=300?'s3':'s2';
/* ---------- the simulated API ---------- */
function Server(cfg){cfg=cfg||{};
 const S={cfg,menu:clone(MENU),orders:[],oid:0,tok:{},tn:0,hooks:[],hid:0,used:0,ver:1,idem:{},flaky:cfg.flaky||0,rid:0,mid:8};
 const J=(s,b,h)=>({s,h:Object.assign(b!=null?{'Content-Type':'application/json'}:{},h||{}),b});
 const E=(s,error,message,extra,h)=>J(s,Object.assign({error,message},extra||{}),h);
 const price=(p,v)=>v===2?{amount:Math.round(p*100),currency:'USD'}:p;
 const item=(m,v)=>Object.assign({},m,{price:price(m.price,v)});
 const auth=h=>{const a=(h.authorization||'').match(/^Bearer\s+(\S+)/i);return a&&S.tok[a[1]]?S.tok[a[1]]:null};
 const findItem=x=>S.menu.find(m=>m.id===+x||(typeof x==='string'&&m.name.toLowerCase()===x.toLowerCase()));
 function hookFire(o,old){const out=[];if(old===o.status)return out;S.hooks.filter(w=>w.event==='order.'+o.status||w.event==='order.updated').forEach(w=>{
  const body={event:'order.'+o.status,data:clone(o)};const sig='sha256='+(Math.abs(Math.sin(o.id*31+STATUS.indexOf(o.status))*1e9)>>>0).toString(16);
  out.push({hook:1,req:{m:'POST',path:w.url,h:{'Content-Type':'application/json','X-Cafe-Signature':sig},b:body},res:{s:200,h:{},b:null}})});return out}
 function body(req){if(req.raw==null||!req.raw.trim())return{ok:true,v:null};const ct=(req.h['content-type']||'').toLowerCase();
  if(!ct.includes('json'))return{r:E(415,'unsupported_media_type','Send a JSON body with the header Content-Type: application/json')};
  try{return{ok:true,v:JSON.parse(req.raw)}}catch(e){return{r:E(400,'invalid_json','The body is not valid JSON: '+String(e.message).replace(/^JSON\.parse: /,'').slice(0,80))}}}
 function handle(req){const extra=[];const m=req.m,h=req.h;
  const vm=req.path.match(/^\/v(\d+)(\/.*)?$/);if(!vm)return{res:E(404,'not_found','Unknown path. Every route starts with a version: /v1/… or /v2/…')};
  const v=+vm[1];if(v<1||v>2)return{res:E(404,'unknown_version','Versions available: v1, v2')};
  const parts=(vm[2]||'/').split('/').filter(Boolean),res0=parts[0]||'',id=parts[1];const q=req.q;
  if(m==='OPTIONS')return{res:{s:204,h:{Allow:'GET, POST, PUT, PATCH, DELETE, OPTIONS'},b:null}};
  if(res0==='openapi.json'&&m==='GET')return{res:J(200,{openapi:'3.1.0',info:{title:'Café Aroma API',version:v+'.4.0'},servers:[{url:'https://api.cafe-aroma.example/v'+v}],
   paths:{'/menu':['get','post'],'/menu/{id}':['get','delete'],'/orders':['get','post'],'/orders/{id}':['get','put','patch','delete'],'/login':['post'],'/webhooks':['get','post']},
   security:cfg.key?['X-API-Key']:cfg.token?['bearerAuth']:[]})};
  const RH={};
  if(cfg.rate){S.used++;const left=Math.max(0,cfg.rate-S.used);Object.assign(RH,{'X-RateLimit-Limit':String(cfg.rate),'X-RateLimit-Remaining':String(left)});
   if(S.used>cfg.rate)return{res:E(429,'rate_limited','Too many requests. Wait before trying again.',{retry_after:30},Object.assign(RH,{'Retry-After':'30'}))}}
  const withRH=r=>{Object.assign(r.h,RH);return r};
  if(cfg.key){const k=h['x-api-key'];if(!k)return{res:withRH(E(401,'missing_api_key','Send your key in the X-API-Key header'))};if(k!=='demo-key-123')return{res:withRH(E(401,'invalid_api_key','This API key does not exist'))}}
  if(S.flaky>0&&res0==='menu'&&!id&&m==='GET'){S.flaky--;return{res:withRH(E(503,'unavailable','The server is overloaded. Try again soon.',null,{'Retry-After':'2'}))}}
  if(res0==='login'){if(m!=='POST')return{res:withRH(E(405,'method_not_allowed','Use POST',null,{Allow:'POST'}))};const bd=body(req);if(bd.r)return{res:withRH(bd.r)};const b=bd.v||{};
   const u=USERS[b.user];if(!u||u.pw!==b.password)return{res:withRH(E(401,'invalid_credentials','Wrong user or password'))};
   const t='tok_'+b.user+'_'+(++S.tn);S.tok[t]={user:b.user,role:u.role};return{res:withRH(J(200,{token:t,token_type:'Bearer',role:u.role,expires_in:3600}))}}
  const who=auth(h);
  const needTok=()=>cfg.token&&!who?withRH(E(401,'unauthorized','Log in and send Authorization: Bearer <token>',null,{'WWW-Authenticate':'Bearer'})):null;
  if(res0==='reports'){S.rid++;return{res:withRH(J(500,{error:'internal_error',message:'Something went wrong on our side. It is not your fault.',request_id:'req_7f3a'+S.rid}))}}
  if(res0==='menu'){
   if(!id){if(m==='GET'){let L0=S.menu.slice();if(q.category)L0=L0.filter(x=>x.category===q.category);if(q.q)L0=L0.filter(x=>x.name.toLowerCase().includes(String(q.q).toLowerCase()));
     if(q.max_price)L0=L0.filter(x=>x.price<=+q.max_price);if(q.sort){const d=q.sort[0]==='-'?-1:1,f=q.sort.replace(/^-/,'');if(f in MENU[0])L0.sort((a,b)=>(a[f]>b[f]?1:a[f]<b[f]?-1:0)*d)}
     const lim=Math.min(50,Math.max(1,+(q.limit||20))),pg=Math.max(1,+(q.page||1)),tot=L0.length,data=L0.slice((pg-1)*lim,pg*lim).map(x=>item(x,v));
     const qs=Object.assign({},q,{page:pg+1});const next=pg*lim<tot?'/v'+v+'/menu?'+Object.entries(qs).map(([a,b])=>a+'='+encodeURIComponent(b)).join('&'):null;
     const tag='"menu-'+S.ver+'"';const H={ETag:tag,'Cache-Control':'max-age=60'};
     if(h['if-none-match']===tag)return{res:withRH({s:304,h:H,b:null})};
     return{res:withRH(J(200,{data,total:tot,page:pg,limit:lim,next},H))}}
    if(m==='POST'){const nt=needTok();if(nt)return{res:nt};if(who&&who.role!=='admin')return{res:withRH(E(403,'forbidden','Only admins can change the menu'))};
     const bd=body(req);if(bd.r)return{res:withRH(bd.r)};const b=bd.v||{};const det=[];if(!b.name)det.push({field:'name',message:'is required'});if(!(+b.price>0))det.push({field:'price',message:'must be a positive number'});
     if(det.length)return{res:withRH(E(422,'validation_failed','Some fields are invalid',{details:det}))};const it={id:++S.mid,name:String(b.name),price:+b.price,category:b.category||'food'};S.menu.push(it);S.ver++;
     return{res:withRH(J(201,item(it,v),{Location:'/v'+v+'/menu/'+it.id}))}}
    return{res:withRH(E(405,'method_not_allowed',m+' is not allowed on /menu',null,{Allow:'GET, POST'}))}}
   const it=S.menu.find(x=>x.id===+id);
   if(m==='GET')return{res:withRH(it?J(200,item(it,v)):E(404,'not_found','There is no menu item '+id))};
   if(m==='DELETE'){const nt=needTok();if(nt)return{res:nt};if(who&&who.role!=='admin')return{res:withRH(E(403,'forbidden','Only admins can change the menu'))};
    if(!it)return{res:withRH(E(404,'not_found','There is no menu item '+id))};S.menu=S.menu.filter(x=>x!==it);S.ver++;return{res:withRH({s:204,h:{},b:null})}}
   return{res:withRH(E(405,'method_not_allowed',m+' is not allowed on /menu/'+id,null,{Allow:'GET, DELETE'}))}}
  if(res0==='orders'){const nt=needTok();if(nt)return{res:nt};
   const mine=o=>!who||who.role==='admin'||o.user===who.user;
   if(!id){if(m==='GET'){let L0=S.orders.filter(mine);if(q.status)L0=L0.filter(o=>o.status===q.status);return{res:withRH(J(200,{data:L0,total:L0.length}))}}
    if(m==='POST'){const ik=h['idempotency-key'];if(ik&&S.idem[ik]){const r=clone(S.idem[ik]);r.h['Idempotent-Replayed']='true';return{res:withRH(r)}}
     const bd=body(req);if(bd.r)return{res:withRH(bd.r)};const b=bd.v;if(b==null)return{res:withRH(E(400,'missing_body','Send a JSON body like {"item": 2, "qty": 1}'))};
     const det=[];const it=findItem(b.item);if(b.item==null)det.push({field:'item',message:'is required'});else if(!it)det.push({field:'item',message:'is not on the menu'});
     if(b.qty==null)det.push({field:'qty',message:'is required'});else if(!Number.isInteger(b.qty)||b.qty<1||b.qty>20)det.push({field:'qty',message:'must be a whole number from 1 to 20'});
     if(det.length)return{res:withRH(E(422,'validation_failed','Some fields are invalid',{details:det}))};
     const o={id:++S.oid,item:it.name,qty:b.qty,total:Math.round(it.price*b.qty*100)/100,status:'received'};if(who)o.user=who.user;S.orders.push(o);
     const r=J(201,clone(o),{Location:'/v'+v+'/orders/'+o.id});if(ik)S.idem[ik]=clone(r);return{res:withRH(r)}}
    return{res:withRH(E(405,'method_not_allowed',m+' is not allowed on /orders',null,{Allow:'GET, POST'}))}}
   const o=S.orders.find(x=>x.id===+id&&mine(x));const nf=()=>({res:withRH(E(404,'not_found','There is no order '+id))});
   if(m==='GET')return o?{res:withRH(J(200,clone(o)))}:nf();
   if(m==='DELETE'){if(!o)return nf();S.orders=S.orders.filter(x=>x!==o);return{res:withRH({s:204,h:{},b:null})}}
   if(m==='PUT'||m==='PATCH'){if(!o)return nf();const bd=body(req);if(bd.r)return{res:withRH(bd.r)};const b=bd.v||{};const det=[];
    if(m==='PUT')['item','qty','status'].forEach(f=>{if(b[f]==null)det.push({field:f,message:'is required (PUT replaces the whole order)'})});
    const it=b.item!=null?findItem(b.item):null;if(b.item!=null&&!it)det.push({field:'item',message:'is not on the menu'});
    if(b.qty!=null&&(!Number.isInteger(b.qty)||b.qty<1||b.qty>20))det.push({field:'qty',message:'must be a whole number from 1 to 20'});
    if(b.status!=null&&!STATUS.includes(b.status))det.push({field:'status',message:'must be one of '+STATUS.join(', ')});
    Object.keys(b).forEach(f=>{if(!['item','qty','status'].includes(f))det.push({field:f,message:'cannot be changed'})});
    if(det.length)return{res:withRH(E(422,'validation_failed','Some fields are invalid',{details:det}))};
    const old=o.status;if(it)o.item=it.name;if(b.qty!=null)o.qty=b.qty;if(b.status)o.status=b.status;const p=(S.menu.find(x=>x.name===o.item)||{price:0}).price;o.total=Math.round(p*o.qty*100)/100;
    return{res:withRH(J(200,clone(o))),extra:hookFire(o,old)}}
   return{res:withRH(E(405,'method_not_allowed',m+' is not allowed here',null,{Allow:'GET, PUT, PATCH, DELETE'}))}}
  if(res0==='webhooks'){if(m==='GET')return{res:withRH(J(200,{data:S.hooks}))};
   if(m==='POST'){const bd=body(req);if(bd.r)return{res:withRH(bd.r)};const b=bd.v||{};const det=[];if(!/^https:\/\//.test(b.url||''))det.push({field:'url',message:'must be an https:// URL'});if(!/^order\.\w+$/.test(b.event||''))det.push({field:'event',message:'e.g. order.ready or order.updated'});
    if(det.length)return{res:withRH(E(422,'validation_failed','Some fields are invalid',{details:det}))};const w={id:++S.hid,url:b.url,event:b.event};S.hooks.push(w);return{res:withRH(J(201,w,{Location:'/v'+v+'/webhooks/'+w.id}))}}
   return{res:withRH(E(405,'method_not_allowed','Use GET or POST',null,{Allow:'GET, POST'}))}}
  return{res:withRH(E(404,'not_found','Unknown route /'+parts.join('/')+'. Try /v'+v+'/menu or /v'+v+'/orders'))}}
 /* CORS, the way a browser applies it */
 function send(req){const out=[];const o=req.h.origin;const allowed=!o||o===SITE||(cfg.cors||[]).includes(o);
  const simple=['GET','HEAD','POST'].includes(req.m)&&!req.h.authorization&&!(req.h['content-type']||'').includes('json')&&!req.h['x-api-key'];
  if(o&&!simple&&req.m!=='OPTIONS'){const ph={s:204,h:allowed?{'Access-Control-Allow-Origin':o,'Access-Control-Allow-Methods':'GET, POST, PUT, PATCH, DELETE','Access-Control-Allow-Headers':'Authorization, Content-Type, X-API-Key, Idempotency-Key'}:{},b:null};
   out.push({pre:1,req:{m:'OPTIONS',path:req.path,q:{},h:{Origin:o,'Access-Control-Request-Method':req.m},b:null},res:ph});if(!allowed){out[0].blocked=1;return out}}
  const r=handle(req);if(o&&allowed&&r.res)r.res.h['Access-Control-Allow-Origin']=o;out.push({req,res:r.res,blocked:o&&!allowed?1:0});(r.extra||[]).forEach(x=>out.push(x));return out}
 function wait(){S.used=0}
 return{S,send,wait}}
/* ---------- raw HTTP text ⇄ request ---------- */
function parse(text){const lines=String(text).replace(/\r/g,'').split('\n');let i=0;while(i<lines.length&&!lines[i].trim())i++;
 const m=(lines[i]||'').trim().match(/^([A-Za-z]+)\s+(\S+)(?:\s+HTTP\/[\d.]+)?$/);if(!m)return null;
 const w=m[1].toUpperCase();if(w==='WAIT')return{wait:1,line:m[0]};const url=m[2].replace(/^https?:\/\/[^/]+/,'');const [path,qs]=url.split('?');const q={};
 (qs||'').split('&').filter(Boolean).forEach(p=>{const [a,b]=p.split('=');q[decodeURIComponent(a)]=decodeURIComponent((b||'').replace(/\+/g,' '))});
 const h={},H={};i++;for(;i<lines.length&&lines[i].trim();i++){const k=lines[i].indexOf(':');if(k>0){const n=lines[i].slice(0,k).trim();h[n.toLowerCase()]=lines[i].slice(k+1).trim();H[n]=h[n.toLowerCase()]}}
 const raw=lines.slice(i+1).join('\n');return{m:w,path:path||'/',q,url,h,H,raw:raw.trim()?raw:null}}
function reqText(r){if(typeof r==='string')return r;const H=r.h||{};let b=r.b;if(b!=null&&typeof b!=='string')b=fmt(b);
 return r.r+(Object.keys(H).length?'\n'+Object.entries(H).map(([k,x])=>k+': '+x).join('\n'):'')+(b!=null?'\n\n'+b:'')}
function rawRes(res){if(!res)return'';const st='HTTP/1.1 '+res.s+' '+(REASON[res.s]||'');return{st,h:Object.entries(res.h||{}).map(([k,x])=>k+': '+x).join('\n'),b:res.b==null?'':typeof res.b==='string'?res.b:fmt(res.b)}}
const hlReq=t=>esc(t).replace(/^(\s*)([A-Z]+)(\s+)(\S+)/,'$1<b class="m">$2</b>$3<span class="u">$4</span>').replace(/^([\w-]+):/gm,'<span class="hk">$1</span>:').replace(/\n\n([\s\S]*)$/,(x,b)=>'\n\n'+hlJ(b.replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')));
/* ---------- states ---------- */
function computeStates(l){return l.steps.map(()=>({}))}
function Scene(el){
 el.innerHTML='<div class="api"><div class="api-req"><div class="api-hd"><small></small><button type="button" class="btn small" data-a="send"></button></div><div class="api-ed"><pre class="api-hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="HTTP request"></textarea></div><div class="api-msg" aria-live="polite"></div></div>'+
  '<div class="api-res"><div class="api-hd"><small></small><span class="api-st"></span></div><pre class="api-out"></pre></div>'+
  '<div class="api-wire" aria-hidden="true"><span class="api-node c"></span><span class="api-line"><i></i></span><span class="api-node s"></span><span class="api-line h"><i></i></span><span class="api-node a"></span></div>'+
  '<div class="api-bot"><div class="api-hist"><small></small><ol></ol></div><div class="api-state"><small></small><div></div></div></div></div>';
 const q=s=>el.querySelector(s),ta=q('textarea'),hlp=q('.api-hl'),out=q('.api-out'),st=q('.api-st'),msg=q('.api-msg'),wire=q('.api-wire'),hist=q('.api-hist ol'),stB=q('.api-state div');
 const api={l:null,k:0,srv:null,ex:[],sel:-1,timer:null,_pl:false,paused:false,orig:''};
 const paint=()=>{hlp.innerHTML=hlReq(ta.value)+'\n';ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight,el.closest('.hero-stage')?56:96)+'px'};
 ['keydown','keyup','keypress'].forEach(t=>ta.addEventListener(t,e=>e.stopPropagation()));
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();sendNow()}});
 ta.addEventListener('input',()=>{stop();paint();msg.textContent=ta.value!==api.orig?L('edited'):'';msg.className='api-msg'});
 ta.addEventListener('scroll',()=>{hlp.scrollTop=ta.scrollTop});
 function labels(){q('.api-req small').textContent=L('req');q('.api-res small').textContent=L('res');q('[data-a="send"]').textContent=L('send')+' ▸';q('.api-node.c').textContent=L('client');q('.api-node.s').textContent=L('server');q('.api-node.a').textContent=L('app');
  q('.api-hist small').textContent=L('hist');q('.api-state small').textContent=L('state')}
 function showEx(i){api.sel=i;const x=api.ex[i];[...hist.children].forEach((li,j)=>li.classList.toggle('on',j===i));
  if(!x){out.innerHTML='<span class="dim">'+esc(L('nores'))+'</span>';st.textContent='';st.className='api-st';return}
  if(x.wait){out.innerHTML='<span class="dim">⏱ '+esc(x.line)+'</span>';st.textContent='';st.className='api-st';return}
  if(x.hook){const q=x.req;st.textContent=x.res.s+' '+(REASON[x.res.s]||'');st.className='api-st '+cls(x.res.s);
   out.innerHTML='<span class="dim">'+esc(L('app'))+' ⇠ '+esc(L('server'))+'</span>\n<span class="sl s3">'+esc(q.m+' '+q.path)+'</span>\n'+Object.entries(q.h).map(([k,v])=>'<span class="hk">'+esc(k)+'</span>: '+esc(v)).join('\n')+'\n\n'+hlJ(fmt(q.b))+'\n\n<span class="sl s2">HTTP/1.1 '+x.res.s+' '+esc(REASON[x.res.s]||'')+'</span>';wire.classList.add('hook');return}
  const r=rawRes(x.res);st.textContent=x.res.s+' '+(REASON[x.res.s]||'');st.className='api-st '+cls(x.res.s);
  out.innerHTML='<span class="sl '+cls(x.res.s)+'">'+esc(r.st)+'</span>\n'+(r.h?r.h.split('\n').map(l=>{const k=l.indexOf(':');return '<span class="hk">'+esc(l.slice(0,k))+'</span>'+esc(l.slice(k))}).join('\n')+'\n':'')+(r.b?'\n'+hlJ(r.b):'')+
   (x.blocked?'\n\n<span class="blk">⚠ '+esc(L('blocked'))+'</span>':'');
  wire.classList.toggle('hook',api.ex.some(e=>e.hook))}
 function row(x){const li=document.createElement('li');if(x.wait){li.className='wait';li.innerHTML='<span>⏱ '+esc(x.line)+'</span>'}
  else li.innerHTML='<span class="d">'+(x.hook?'⇢':'→')+'</span><b class="m">'+esc(x.req.m)+'</b> <span class="u">'+esc((x.req.url||x.req.path))+'</span>'+(x.pre?' <em>'+esc(L('pre'))+'</em>':'')+(x.hook?' <em>webhook</em>':'')+
   '<span class="r '+cls(x.res.s)+'">'+x.res.s+'</span>'+(x.blocked?'<span class="blk">CORS ✕</span>':'');
  li.onclick=()=>{stop();showEx([...hist.children].indexOf(li));const e=api.ex[api.sel];if(e&&!e.wait&&!e.hook&&!e.pre&&e.text!=null){ta.value=e.text;api.orig=e.text;paint();msg.textContent=''}};hist.appendChild(li)}
 function state(){const S=api.srv.S,c=S.cfg;const bits=[];
  bits.push('<div><b>'+esc(L('orders'))+'</b> '+(S.orders.length?S.orders.map(o=>'<code>#'+o.id+' '+esc(o.qty+'× '+o.item)+' · '+esc(o.status)+'</code>').join(' '):'<i>'+esc(L('none'))+'</i>')+'</div>');
  if(c.rate)bits.push('<div><b>'+esc(L('rate'))+'</b> '+Math.max(0,c.rate-S.used)+'/'+c.rate+' '+esc(L('left'))+'</div>');
  if(Object.keys(S.tok).length)bits.push('<div><b>'+esc(L('tokens'))+'</b> '+Object.entries(S.tok).map(([t,u])=>'<code>'+esc(t)+' · '+esc(u.role)+'</code>').join(' ')+'</div>');
  if(S.hooks.length)bits.push('<div><b>'+esc(L('hooks'))+'</b> '+S.hooks.map(w=>'<code>'+esc(w.event)+' → '+esc(w.url)+'</code>').join(' ')+'</div>');
  stB.innerHTML=bits.join('')}
 function apply(text,silent){const r=parse(text);if(!r)return null;if(r.wait){api.srv.wait();const x={wait:1,line:r.line+' · '+L('later')};api.ex.push(x);if(!silent)row(x);return[x]}
  const xs=api.srv.send({m:r.m,path:r.path,q:r.q,url:r.url,h:r.h,raw:r.raw});xs.forEach((x,j)=>{if(!x.pre&&!x.hook&&j===xs.findIndex(y=>!y.pre&&!y.hook)){x.text=text}if(x.hook)x.req.url=x.req.path;if(!x.req.url)x.req.url=x.req.path;api.ex.push(x);if(!silent)row(x)});return xs}
 function fly(xs,done){const red=matchMedia('(prefers-reduced-motion: reduce)').matches;let j=0;
  const one=()=>{if(!api._pl&&!done.force)return;if(api.paused){api.resume=one;return}const x=xs[j];if(!x){api._pl=false;done();return}
   showEx(api.ex.indexOf(x));if(red||x.wait){j++;api.timer=setTimeout(one,red?0:300);return}
   wire.className='api-wire'+(api.ex.some(e=>e.hook)?' hook':'')+' '+(x.hook?'goh':'go');api.timer=setTimeout(()=>{wire.className='api-wire'+(api.ex.some(e=>e.hook)?' hook':'')+' '+(x.hook?'backh ':'back ')+cls(x.res.s);api.timer=setTimeout(()=>{j++;one()},420)},420)};one()}
 function sendNow(){stop();const xs=apply(ta.value,false);if(!xs){msg.textContent=L('bad');msg.className='api-msg warn';return}msg.textContent='';api.orig=ta.value;state();api._pl=true;fly(xs,()=>{showEx(api.ex.length-1);state()})}
 q('[data-a="send"]').onclick=sendNow;
 const stop=()=>{clearTimeout(api.timer);api._pl=false;wire.className='api-wire'+(api.ex.some(e=>e.hook)?' hook':'')};
 function build(k,cfg){api.srv=Server(cfg);api.ex=[];hist.innerHTML='';const lv=api.l.v||{};(lv.setup||[]).forEach(t=>apply(reqText(t),true));
  for(let i=0;i<k;i++){const s=api.l.steps[i];((s.v&&s.v.reqs)||[]).forEach(t=>apply(reqText(t),true))}api.ex=[];}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{stop();api.paused=false;api.k=k;labels();const st0=api.l.steps[k]||{};const v=Object.assign({},api.l.v||{},st0.v||{});
  build(k,Object.assign({},(api.l.v||{}).cfg||{},(st0.v||{}).cfg||{}));(v.pre||[]).forEach(t=>apply(reqText(t),false));const reqs=(st0.v&&st0.v.reqs)||[];
  const draft=v.draft!=null?reqText(v.draft):reqs.length?reqText(reqs[reqs.length-1]):'';
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!anim||red||!reqs.length){reqs.forEach(t=>apply(reqText(t),false));ta.value=draft;api.orig=draft;paint();showEx(api.ex.length-1);state();msg.textContent='';return}
  api._pl=true;let i=0;ta.value='';paint();showEx(-1);state();
  const next=()=>{if(!api._pl)return;if(api.paused){api.resume=next;return}if(i>=reqs.length){api._pl=false;if(v.draft!=null){ta.value=draft;api.orig=draft;paint()}return}
   const t=reqText(reqs[i++]);let c=0;const typ=()=>{if(!api._pl)return;if(api.paused){api.resume=typ;return}c=Math.min(t.length,c+4);ta.value=t.slice(0,c);paint();
    if(c<t.length)api.timer=setTimeout(typ,14);else{api.orig=t;api.timer=setTimeout(()=>{const xs=apply(t,false);state();fly(xs,()=>{state();api._pl=true;api.timer=setTimeout(next,650)})},200)}};typ()};
  api.timer=setTimeout(next,250)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.srv){labels();showEx(api.sel);state()}};
 api.lab=(cfg,setup,draft)=>{api.l={steps:[{v:{}}],v:{cfg,setup:setup||[]}};labels();build(0,cfg);ta.value=draft||'';api.orig=ta.value;paint();showEx(-1);state()};
 api.draft=t=>{stop();ta.value=t;api.orig='';paint();msg.textContent='';ta.focus()};
 return api}
function legendHTML(){return '<span><i class="api-k s2"></i>2xx '+esc(['success','sucesso','éxito'][LI])+'</span><span><i class="api-k s3"></i>3xx</span><span><i class="api-k s4"></i>4xx '+esc(['client error','erro do cliente','error del cliente'][LI])+'</span><span><i class="api-k s5"></i>5xx '+esc(['server error','erro do servidor','error del servidor'][LI])+'</span>'}
/* ---------- lab ---------- */
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="api-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '<button type="button" class="btn small ghost" data-a="reset">'+esc(C.t('lab_reset'))+'</button></div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage api-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const reset=()=>scn.lab(D.cfg||{},D.setup||[],ex.length?reqText(ex[0].req):'');reset();
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>scn.draft(reqText(ex[+b.dataset.i].req)));box.querySelector('[data-a="reset"]').onclick=reset;return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,Server,parse,reqText};
})();
