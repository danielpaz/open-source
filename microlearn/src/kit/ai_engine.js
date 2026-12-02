/* AI.Micro engine: a transparent, in-page "AI workbench". Everything is computed here with tiny models you can inspect:
   a toy tokenizer, an n-gram next-word model with temperature, concept embeddings with a 2D map, keyword vs semantic search,
   chunking, prompt comparison, a RAG pipeline, an agent loop, an eval table and a cost calculator. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const W={tokens:['tokens','tokens','tokens'],chars:['characters','caracteres','caracteres'],words:['words','palavras','palabras'],perword:['tokens per word','tokens por palavra','tokens por palabra'],
 text:['Text','Texto','Texto'],prompt:['Prompt','Prompt','Prompt'],next:['Next word','Próxima palavra','Siguiente palabra'],gen:['Generate','Gerar','Generar'],reset:['Reset','Recomeçar','Reiniciar'],
 temp:['Temperature','Temperatura','Temperatura'],topk:['Top-k','Top-k','Top-k'],cands:['Most likely next words','Próximas palavras mais prováveis','Siguientes palabras más probables'],
 window:['Context window','Janela de contexto','Ventana de contexto'],outctx:['outside the window: the model cannot see it','fora da janela: o modelo não vê','fuera de la ventana: el modelo no lo ve'],
 query:['Query','Consulta','Consulta'],keyword:['Keyword match','Busca por palavra-chave','Búsqueda por palabra clave'],semantic:['Meaning (embeddings)','Significado (embeddings)','Significado (embeddings)'],
 nearest:['Nearest by meaning','Mais próximos pelo significado','Más cercanos por significado'],sim:['similarity','similaridade','similitud'],chunk:['Chunk size','Tamanho do trecho','Tamaño del fragmento'],
 overlap:['overlap','sobreposição','solapamiento'],chunks:['chunks','trechos','fragmentos'],output:['Output','Resposta','Respuesta'],question:['Question','Pergunta','Pregunta'],
 retrieve:['Retrieve','Recuperar','Recuperar'],augment:['Augment the prompt','Montar o prompt','Ampliar el prompt'],generate:['Generate','Gerar','Generar'],answer:['Answer','Resposta','Respuesta'],
 tools:['Tools','Ferramentas','Herramientas'],goal:['Goal','Objetivo','Objetivo'],think:['Thought','Pensamento','Pensamiento'],act:['Action','Ação','Acción'],obs:['Observation','Observação','Observación'],
 final:['Final answer','Resposta final','Respuesta final'],input:['Input','Entrada','Entrada'],expected:['Expected','Esperado','Esperado'],got:['Model output','Saída do modelo','Salida del modelo'],
 pass:['pass','passou','pasó'],fail:['fail','falhou','falló'],score:['Score','Nota','Puntuación'],calls:['Calls per day','Chamadas por dia','Llamadas por día'],
 model:['Model','Modelo','Modelo'],perday:['per day','por dia','por día'],latency:['latency','latência','latencia'],cost:['cost','custo','costo'],
 hint:['Edit the text: everything updates as you type.','Edite o texto: tudo se atualiza enquanto você digita.','Edita el texto: todo se actualiza mientras escribes.'],
 none:['no match','nenhum resultado','sin resultados'],ctxin:['Context sent to the model','Contexto enviado ao modelo','Contexto enviado al modelo']};
const L=k=>T(W[k]);
/* ---------- tokenizer: whole common words are one token; other words split into 3-4 letter pieces ---------- */
const VOCAB=new Set(('the a an is are was of to in on and or for with it this that i you we they my your can do does not what how when where why which who '+
 'coffee tea cake milk cup price open close hours today good great hot cold day time new like would want please thanks thank hello yes no one two three '+
 'model token tokens word words text data learn learning ai answer question prompt list write short long make use the be have has will from at by as but '+
 'o a os as um uma de da do e é em no na para com que se não por mais muito bom boa café chá bolo leite preço hoje dia hora quero obrigado olá sim '+
 'el la los las un una de del y es en para con que se no por más muy bueno buena té pastel leche precio hoy día hora quiero gracias hola sí').split(' '));
function tokenize(text){const out=[];const re=/(\s*)([\p{L}\p{N}]+|[^\s\p{L}\p{N}])/gu;let m;
 while((m=re.exec(text))){const sp=m[1]?' ':'',w=m[2];const lw=w.toLowerCase();
  if(VOCAB.has(lw)||w.length<=3||!/\p{L}/u.test(w)){out.push(sp+w);continue}
  let i=0,first=true;while(i<w.length){const n=(w.length-i<=5)?w.length-i:(i===0?4:3);out.push((first?sp:'')+w.slice(i,i+n));first=false;i+=n}}
 return out}
const tid=t=>{let h=7;for(const c of t)h=(h*31+c.codePointAt(0))%50257;return h};
/* ---------- n-gram language model ---------- */
const LMC={};
function lm(corpus){const key=corpus.join('\n');if(LMC[key])return LMC[key];const tri={},bi={},uni={};
 corpus.forEach(s=>{const w=['<s>'].concat(words(s));for(let i=0;i<w.length;i++){if(i)uni[w[i]]=(uni[w[i]]||0)+1;if(i>0){const b=(bi[w[i-1]]=bi[w[i-1]]||{});b[w[i]]=(b[w[i]]||0)+1}
  if(i>1){const k=w[i-2]+' '+w[i-1];const t=(tri[k]=tri[k]||{});t[w[i]]=(t[w[i]]||0)+1}}});
 return LMC[key]={tri,bi,uni}}
const words=s=>(String(s).toLowerCase().match(/[\p{L}\p{N}]+|[.,!?]/gu)||[]);
function dist(M,ctx,temp,topk){let w=words(ctx);const k=w.lastIndexOf('.');if(k>=0)w=['<s>'].concat(w.slice(k+1));else w=['<s>'].concat(w);let c=null;
 if(w.length>1)c=M.tri[w[w.length-2]+' '+w[w.length-1]];if(!c&&w.length)c=M.bi[w[w.length-1]];if(!c)c=M.uni;
 const t=Math.max(0.05,temp);let e=Object.entries(c).map(([k,n])=>[k,Math.pow(n,1/t)]);e.sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));if(topk)e=e.slice(0,topk);
 const z=e.reduce((s,x)=>s+x[1],0);return e.map(([k,v])=>[k,v/z])}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sample(d,r){let x=r(),s=0;for(const[k,p]of d){s+=p;if(x<=s)return k}return d.length?d[d.length-1][0]:'.'}
const join=(s,w)=>/^[.,!?]$/.test(w)?s+w:s+' '+w;
/* ---------- concept embeddings: 8 readable dimensions ---------- */
const DIMS=[['drinks','bebidas','bebidas'],['food','comida','comida'],['money','dinheiro','dinero'],['time','tempo','tiempo'],['place','lugar','lugar'],['tech','tecnologia','tecnología'],['service','atendimento','servicio'],['outdoors','ar livre','aire libre']];
const LEX={};
(function(){const add=(v,ws)=>ws.split(' ').forEach(w=>{LEX[w]=v});const one=(i,x)=>{const v=[0,0,0,0,0,0,0,0];v[i]=x||1;return v};
 add(one(0),'coffee café espresso tea chá té drink drinks bebida bebidas cup cups xícara taza juice suco jugo water água agua cappuccino');
 add([1,0,0,0,0,0,0,0.1],'iced gelado helado');add([.8,.4,0,0,0,0,0,0],'latte milk leite leche mocha');
 add(one(1),'cake cakes bolo bolos pastel pasteles bread pão pan croissant sandwich sanduíche sándwich cookie cookies biscoito galleta food comida lunch almoço almuerzo snack lanche vegan vegano vegana gluten');
 add([.6,.7,.3,0,0,0,0,0],'menu cardápio carta');
 add([0,0,.6,0,0,0,0,0],'much quanto cuánto cuanto');add(one(2),'price prices preço preços precio precios cost costs custo custa cuesta costo cheap barato barata expensive caro cara pay paga pagar card cartão tarjeta discount desconto descuento money dinheiro dinero refund reembolso tip gorjeta propina');
 add(one(3),'open opening abrimos abre aberto abierto close closes fecha fechado cierra cerrado hours horário horario morning manhã mañana night noite noche sunday domingo today hoje hoy when quando cuándo cuando time hora weekend minutes minutos late tarde early cedo temprano');
 add(one(4),'where onde dónde donde address endereço dirección street rua calle near perto cerca parking estacionamento estacionamiento downtown centro map mapa located fica queda location');
 add(one(5),'wifi wi internet app aplicativo password senha contraseña online laptop notebook portátil charger carregador cargador plug tomada enchufe');
 add(one(6),'staff equipe personal barista baristas delivery entrega domicilio reservation reserva reservar reservations reservas book table mesa group grupo help ajuda ayuda friendly simpático amable service serviço servicio order pedido');
 add(one(7),'dog dogs cachorro cachorros perro perros pet pets mascota mascotas garden jardim jardín outside fora afuera terrace terraço terraza rain chuva lluvia sun sol weather clima');
 add([0,0,0,0,.6,0,.2,.7],'patio quintal');})();
function vec(text){const v=[0,0,0,0,0,0,0,0];let n=0;words(text).forEach(w=>{const x=LEX[w]||LEX[w.replace(/s$/,'')];if(x){x.forEach((a,i)=>v[i]+=a);n++}});return n?v.map(a=>a/n):v}
const cos=(a,b)=>{let d=0,x=0,y=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return x&&y?d/Math.sqrt(x*y):0};
const ANG=DIMS.map((_,i)=>[Math.cos(i/DIMS.length*2*Math.PI-Math.PI/2),Math.sin(i/DIMS.length*2*Math.PI-Math.PI/2)]);
function pos(v){const s=v.reduce((a,b)=>a+b,0);if(!s)return[0,0];let x=0,y=0;v.forEach((a,i)=>{x+=a*ANG[i][0];y+=a*ANG[i][1]});const n=Math.sqrt(v.reduce((a,b)=>a+b*b,0))/s;return[x/s*(0.55+0.45*n),y/s*(0.55+0.45*n)]}
/* ---------- keyword search: TF-IDF over plain words ---------- */
const STOP=new Set('the a an is are of to in on and or for with it do does can i you we my your what how when where o a os as um uma de da do e é em no na para com que se não el la los las un una del y es en con se'.split(' '));
const kw=s=>words(s).filter(w=>w.length>1&&!STOP.has(w)).map(w=>w.replace(/s$/,''));
function kwScores(docs,q){const D=docs.map(kw),N=D.length;const df={};D.forEach(d=>new Set(d).forEach(w=>df[w]=(df[w]||0)+1));
 const tv=d=>{const v={};d.forEach(w=>v[w]=(v[w]||0)+1);for(const w in v)v[w]*=Math.log(1+N/(df[w]||1));return v};
 const qv=tv(kw(q));return D.map(d=>{const v=tv(d);let s=0,a=0,b=0;for(const w in qv){s+=(v[w]||0)*qv[w];a+=qv[w]*qv[w]}for(const w in v)b+=v[w]*v[w];return a&&b?s/Math.sqrt(a*b):0})}
const semScores=(docs,q)=>{const qv=vec(q);return docs.map(d=>Math.max(0,cos(vec(d),qv)))};
function chunkText(t,size,ov){const w=String(t).split(/\s+/).filter(Boolean),out=[];const st=Math.max(1,size-ov);for(let i=0;i<w.length;i+=st){out.push(w.slice(i,i+size).join(' '));if(i+size>=w.length)break}return out}
/* ---------- rendering ---------- */
const PAL=['#7C3AED','#0E7490','#B45309','#BE185D','#15803D','#1D4ED8','#9333EA','#C2410C'];
const bar=(p,cls)=>'<span class="ai-bar'+(cls?' '+cls:'')+'"><i style="width:'+Math.round(Math.max(0,Math.min(1,p))*100)+'%"></i></span>';
const pct=p=>Math.round(p*100)+'%';
function tokHTML(text){const t=tokenize(text);const nw=words(text).filter(w=>/\p{L}|\p{N}/u.test(w)).length;
 return '<div class="ai-toks">'+t.map((x,i)=>'<span class="ai-tok" style="--c:'+PAL[i%PAL.length]+'" title="id '+tid(x)+'">'+esc(x.replace(/ /g,'·'))+'</span>').join('')+'</div>'+
 '<div class="ai-stats"><span><b>'+t.length+'</b> '+L('tokens')+'</span><span><b>'+[...text].length+'</b> '+L('chars')+'</span><span><b>'+nw+'</b> '+L('words')+'</span><span><b>'+(nw?(t.length/nw).toFixed(2):'0')+'</b> '+L('perword')+'</span></div>'}
function distHTML(d,pick){return '<div class="ai-dist"><small>'+L('cands')+'</small>'+d.slice(0,8).map(([w,p])=>'<div class="ai-cand'+(w===pick?' pick':'')+'"><code>'+esc(w)+'</code>'+bar(p)+'<span>'+pct(p)+'</span></div>').join('')+'</div>'}
function mapHTML(items,q){const pts=items.map(t=>({t,v:vec(t)})).filter(p=>p.v.some(a=>a));const qv=q?vec(q):null;const C=[210,150],RX=110,RY=88;const P=v=>{const[x,y]=pos(v);return[C[0]+x*RX,C[1]+y*RY]};
 const grp={};pts.forEach(p=>{const[x,y]=P(p.v);const k=Math.round(x/6)+','+Math.round(y/6);(grp[k]=grp[k]||[]).push(p);p.x=x;p.y=y});
 Object.values(grp).forEach(g=>{if(g.length<2)return;const R=Math.min(30,10+g.length*4);g.forEach((p,i)=>{const a=i/g.length*2*Math.PI-Math.PI/2;p.ax=Math.cos(a);p.ay=Math.sin(a);p.x+=Math.cos(a)*R;p.y+=Math.sin(a)*R*0.8})});
 let s='<svg viewBox="0 0 420 300" class="ai-map" role="img">';
 DIMS.forEach((d,i)=>{const x=C[0]+ANG[i][0]*182,y=C[1]+ANG[i][1]*138;s+='<text x="'+x.toFixed(1)+'" y="'+(y+3).toFixed(1)+'" class="ai-axis" text-anchor="middle">'+esc(T(d))+'</text>'});
 let near=[];const qok=qv&&qv.some(a=>a);let qx=0,qy=0;if(qok){[qx,qy]=P(qv);near=pts.map(p=>[p,cos(p.v,qv)]).sort((a,b)=>b[1]-a[1]).slice(0,3);near.forEach(([p])=>{s+='<line x1="'+qx.toFixed(1)+'" y1="'+qy.toFixed(1)+'" x2="'+p.x.toFixed(1)+'" y2="'+p.y.toFixed(1)+'" class="ai-link"/>'})}
 pts.forEach(p=>{const ax=p.ax!=null?p.ax:(p.x<C[0]-4?-1:1),ay=p.ay||0;const an=ax<-0.35?'end':ax>0.35?'start':'middle';const tx=p.x+(an==='end'?-6:an==='start'?6:0),ty=p.y+(an==='middle'?(ay<0?-7:12):3);s+='<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3.6" fill="'+PAL[p.v.indexOf(Math.max(...p.v))]+'"/><text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" class="ai-pt" text-anchor="'+an+'">'+esc(p.t)+'</text>'});
 if(qok){s+='<rect x="'+(qx-5).toFixed(1)+'" y="'+(qy-5).toFixed(1)+'" width="10" height="10" class="ai-q" transform="rotate(45 '+qx.toFixed(1)+' '+qy.toFixed(1)+')"/><text x="'+qx.toFixed(1)+'" y="'+(qy+17).toFixed(1)+'" class="ai-pt q" text-anchor="middle">'+esc(q)+'</text>'}
 s+='</svg>';if(near.length)s+='<div class="ai-dist"><small>'+L('nearest')+'</small>'+near.map(([p,c])=>'<div class="ai-cand"><code>'+esc(p.t)+'</code>'+bar(c)+'<span>'+c.toFixed(2)+'</span></div>').join('')+'</div>';return s}
function searchHTML(docs,q,method){const k=kwScores(docs,q),m=semScores(docs,q);const show=(sc,title)=>{const o=docs.map((d,i)=>[d,sc[i],i]).sort((a,b)=>b[1]-a[1]);
  return '<div class="ai-col"><small>'+title+'</small>'+o.map(([d,s,i],r)=>'<div class="ai-doc'+(r===0&&s>0.05?' top':'')+(s<0.05?' zero':'')+'"><span class="ai-n">'+(i+1)+'</span><span class="ai-dt">'+esc(d)+'</span>'+bar(s)+'<em>'+s.toFixed(2)+'</em></div>').join('')+'</div>'};
 return '<div class="ai-cols'+(method==='both'?' two':'')+'">'+(method!=='semantic'?show(k,L('keyword')):'')+(method!=='keyword'?show(m,L('semantic')):'')+'</div>'}
function segHTML(segs){return '<div class="ai-prompt">'+(segs||[]).map(s=>'<div class="ai-seg '+esc(s[0])+'"><small>'+esc(T(s[2])||s[0])+'</small><div>'+esc(T(s[1])).replace(/\n/g,'<br>')+'</div></div>').join('')+'</div>'}
function costHTML(v,calls){const rows=v.models.map(m=>{const per=(v.tin*m[1]+v.tout*m[2])/1e6;return[m,per,per*calls]});const mx=Math.max(...rows.map(r=>r[2]));
 return '<div class="ai-cost"><div class="ai-stats"><span><b>'+v.tin+'</b> '+L('tokens')+' in</span><span><b>'+v.tout+'</b> '+L('tokens')+' out</span><span><b>'+calls.toLocaleString()+'</b> '+L('calls').toLowerCase()+'</span></div>'+
 rows.map(([m,per,day])=>'<div class="ai-cand"><code>'+esc(T(m[0]))+'</code>'+bar(day/mx)+'<span>$'+day.toFixed(2)+' '+L('perday')+' · '+m[3]+' ms</span></div>').join('')+'</div>'}
/* ---------- states ---------- */
function computeStates(l){return l.steps.map(()=>({m:{}}))}
function Scene(el){
 el.innerHTML='<div class="ai"><div class="ai-in"></div><div class="ai-viz" aria-live="polite"></div></div>';
 const inEl=el.querySelector('.ai-in'),vz=el.querySelector('.ai-viz');
 const api={l:null,k:0,v:{},timer:null,_pl:false,paused:false,st:{}};
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 const later=(f,ms)=>{const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}f()};api.timer=setTimeout(go,ms)};
 function input(kind,val,label,attrs){return '<label class="ai-field"><small>'+esc(label)+'</small>'+(kind==='area'?'<textarea rows="3" spellcheck="false" data-f>'+esc(val)+'</textarea>':'<input data-f spellcheck="false" value="'+esc(val)+'"'+(attrs||'')+'>')+'</label>'}
 function bindF(cb){const f=inEl.querySelector('[data-f]');if(!f)return;['keydown','keyup','keypress'].forEach(k=>f.addEventListener(k,e=>e.stopPropagation()));f.addEventListener('input',()=>{stop();cb(f.value)})}
 const R={
  tokens(v,anim){const st=api.st;st.text=st.text!=null?st.text:T(v.text);inEl.innerHTML=input('area',st.text,L('text'));
   const draw=t=>{vz.innerHTML=tokHTML(t)};bindF(t=>{st.text=t;draw(t)});
   if(anim){const t=st.text;let i=0;api._pl=true;const step=()=>{i=Math.min(t.length,i+2);draw(t.slice(0,i));if(i<t.length)later(step,30);else api._pl=false};step()}else draw(st.text)},
  next(v,anim){const st=api.st;const M=lm(T(v.corpus||api.l.v.corpus).split('\n'));st.text=st.text!=null?st.text:T(v.prompt);st.temp=st.temp!=null?st.temp:(v.temp!=null?v.temp:1);st.topk=v.topk||0;
   st.r=st.r||rng(v.seed||7);
   inEl.innerHTML=input('text',st.text,L('prompt'))+'<div class="ai-ctl"><label><small>'+L('temp')+' <b data-tv>'+st.temp.toFixed(1)+'</b></small><input type="range" min="0.1" max="2" step="0.1" value="'+st.temp+'" data-t aria-label="'+esc(L('temp'))+'"></label>'+
    '<button type="button" class="btn small" data-a="one">'+L('next')+' →</button><button type="button" class="btn small ghost" data-a="gen">'+L('gen')+'</button><button type="button" class="btn small ghost" data-a="rs">'+L('reset')+'</button></div>';
   const fi=inEl.querySelector('[data-f]');
   const draw=pick=>{const d=dist(M,st.text,st.temp,st.topk);vz.innerHTML='<div class="ai-gen">'+esc(st.text)+'<span class="ai-caret"></span></div>'+distHTML(d,pick);return d};
   const one=()=>{const d=dist(M,st.text,st.temp,st.topk);const w=sample(d,st.r);draw(w);st.text=join(st.text,w);fi.value=st.text;return w};
   bindF(t=>{st.text=t;draw()});
   inEl.querySelector('[data-t]').addEventListener('input',e=>{stop();st.temp=+e.target.value;inEl.querySelector('[data-tv]').textContent=st.temp.toFixed(1);draw()});
   inEl.querySelector('[data-a="one"]').onclick=()=>{stop();one();setTimeout(()=>{if(!api._pl)draw()},450)};
   inEl.querySelector('[data-a="gen"]').onclick=()=>{stop();api._pl=true;let n=0;const go=()=>{const w=one();n++;if(w!=='.'&&n<14)later(go,380);else{api._pl=false;later(()=>draw(),300);api._pl=false;setTimeout(()=>draw(),400)}};go()};
   inEl.querySelector('[data-a="rs"]').onclick=()=>{stop();st.text=T(v.prompt);st.r=rng(v.seed||7);fi.value=st.text;draw()};
   const n=v.gen||0;if(anim&&n){api._pl=true;let i=0;draw();const go=()=>{one();i++;if(i<n)later(go,650);else{api._pl=false;setTimeout(()=>{if(!api._pl)draw()},650)}};later(go,700)}else{for(let i=0;i<n;i++){const d=dist(M,st.text,st.temp,st.topk);st.text=join(st.text,sample(d,st.r))}fi.value=st.text;draw()}},
  context(v,anim){const msgs=(v.msgs||[]).map(m=>[m[0],T(m[1])]);const win=v.window||40;inEl.innerHTML='';let used=0;const keep=[];msgs.forEach((m,i)=>{if(m[0]==='system'&&v.pin){keep[i]=true;used+=tokenize(m[1]).length}});for(let i=msgs.length-1;i>=0;i--){if(keep[i])continue;const n=tokenize(msgs[i][1]).length;keep[i]=used+n<=win;if(keep[i])used+=n}
   const all=msgs.reduce((s,m)=>s+tokenize(m[1]).length,0);
   vz.innerHTML='<div class="ai-win"><small>'+L('window')+': '+win+' '+L('tokens')+' · '+used+' / '+all+'</small>'+bar(used/win)+'</div><div class="ai-chat">'+msgs.map((m,i)=>'<div class="ai-msg '+esc(m[0])+(keep[i]?'':' out')+(anim?' rev':'')+'" style="--d:'+(i*0.25)+'s"><small>'+esc(m[0])+' · '+tokenize(m[1]).length+' '+L('tokens')+(keep[i]?'':' · '+L('outctx'))+'</small><div>'+esc(m[1])+'</div></div>').join('')+'</div>'},
  map(v){const st=api.st;st.q=st.q!=null?st.q:T(v.q||'');const items=T(v.words).split(/\s*,\s*/);inEl.innerHTML=input('text',st.q,L('query'));const draw=()=>{vz.innerHTML=mapHTML(items,st.q)};bindF(q=>{st.q=q;draw()});draw()},
  search(v){const st=api.st;st.q=st.q!=null?st.q:T(v.q);const docs=(v.docs||api.l.v.docs).map(T);inEl.innerHTML=input('text',st.q,L('query'));const draw=()=>{vz.innerHTML=searchHTML(docs,st.q,v.method||'both')};bindF(q=>{st.q=q;draw()});draw()},
  chunk(v){const st=api.st;st.size=st.size||v.size||12;const ov=v.overlap||0;const t=T(v.doc||api.l.v.doc);
   inEl.innerHTML='<div class="ai-ctl"><label><small>'+L('chunk')+' <b data-tv>'+st.size+'</b> '+L('words')+' · '+L('overlap')+' '+ov+'</small><input type="range" min="4" max="40" step="1" value="'+st.size+'" data-t aria-label="'+esc(L('chunk'))+'"></label></div>';
   const draw=()=>{const c=chunkText(t,st.size,ov);vz.innerHTML='<div class="ai-stats"><span><b>'+c.length+'</b> '+L('chunks')+'</span></div><div class="ai-chunks">'+c.map((x,i)=>'<span class="ai-chunk" style="--c:'+PAL[i%PAL.length]+'"><b>'+(i+1)+'</b> '+esc(x)+'</span>').join('')+'</div>'+(v.q?searchHTML(c,T(v.q),'semantic'):'')};
   inEl.querySelector('[data-t]').addEventListener('input',e=>{st.size=+e.target.value;inEl.querySelector('[data-tv]').textContent=st.size;draw()});draw()},
  prompt(v,anim){inEl.innerHTML='';const side=(p,lbl)=>'<div class="ai-col"><small>'+esc(T(lbl)||L('prompt'))+'</small>'+segHTML(p.segs)+'<small>'+L('output')+'</small><div class="ai-out'+(p.bad?' bad':p.good?' good':'')+'" data-o></div></div>';
   const ps=v.b?[v.a,v.b]:[v.a];vz.innerHTML='<div class="ai-cols'+(ps.length>1?' two':'')+'">'+ps.map(p=>side(p,p.label)).join('')+'</div>';
   const outs=[...vz.querySelectorAll('[data-o]')];const full=ps.map(p=>T(p.out));
   if(anim){api._pl=true;let i=0;const go=()=>{i+=3;outs.forEach((o,j)=>o.textContent=full[j].slice(0,i));if(full.some(f=>i<f.length))later(go,22);else api._pl=false};later(go,300)}else outs.forEach((o,j)=>o.textContent=full[j])},
  rag(v,anim){inEl.innerHTML='';const docs=(v.docs||api.l.v.docs).map(T),q=T(v.q),k=v.k||2,stage=v.stage==null?3:v.stage;const sc=semScores(docs,q).map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0]).slice(0,k);
   const S=[L('question'),L('retrieve'),L('augment'),L('generate')];
   let h='<div class="ai-pipe">'+S.map((s,i)=>'<span class="ai-stage'+(i<=stage?' on':'')+'">'+(i+1)+'. '+s+'</span>').join('<b>›</b>')+'</div><div class="ai-ragq"><small>'+L('question')+'</small>'+esc(q)+'</div>';
   if(stage>=1)h+='<div class="ai-col"><small>'+L('retrieve')+' · top '+k+'</small>'+docs.map((d,i)=>{const hit=sc.find(x=>x[1]===i);return '<div class="ai-doc'+(hit?' top':' zero')+'"><span class="ai-n">'+(i+1)+'</span><span class="ai-dt">'+esc(d)+'</span>'+(hit?'<em>'+hit[0].toFixed(2)+'</em>':'')+'</div>'}).join('')+'</div>';
   if(stage>=2)h+=segHTML([['sys',v.sys||['Answer only from the context. Cite sources like [1]. If the answer is not there, say you do not know.','Responda só com base no contexto. Cite as fontes como [1]. Se a resposta não estiver lá, diga que não sabe.','Responde solo con el contexto. Cita las fuentes como [1]. Si la respuesta no está, di que no lo sabes.'],['Instructions','Instruções','Instrucciones']],
    ['ctx',sc.map(x=>'['+(x[1]+1)+'] '+docs[x[1]]).join('\n'),W.ctxin],['user',q,W.question]]);
   if(stage>=3)h+='<small class="ai-lbl">'+L('answer')+'</small><div class="ai-out good" data-o></div>';
   vz.innerHTML=h;const o=vz.querySelector('[data-o]');if(o){const a=T(v.answer);if(anim){api._pl=true;let i=0;const go=()=>{i+=3;o.textContent=a.slice(0,i);if(i<a.length)later(go,22);else api._pl=false};later(go,400)}else o.textContent=a}},
  agent(v,anim){inEl.innerHTML='';const tr=(v.trace||[]).map(x=>[x[0],T(x[1])]);const K={think:'think',act:'act',obs:'obs',final:'final'};
   vz.innerHTML='<div class="ai-ragq"><small>'+L('goal')+'</small>'+esc(T(v.goal))+'</div>'+(v.tools?'<div class="ai-tools"><small>'+L('tools')+'</small>'+v.tools.map(t=>'<code>'+esc(t)+'</code>').join('')+'</div>':'')+'<div class="ai-trace"></div>';
   const box=vz.querySelector('.ai-trace');const row=x=>'<div class="ai-step '+x[0]+'"><small>'+L(K[x[0]]||'think')+'</small><div>'+esc(x[1])+'</div></div>';
   if(anim){api._pl=true;let i=0;const go=()=>{box.insertAdjacentHTML('beforeend',row(tr[i]));i++;if(i<tr.length)later(go,900);else api._pl=false};later(go,300)}else box.innerHTML=tr.map(row).join('')},
  eval(v,anim){inEl.innerHTML='';const cs=(v.cases||[]);const ok=cs.filter(c=>c[3]).length;
   vz.innerHTML='<div class="ai-stats"><span>'+L('score')+' <b>'+ok+' / '+cs.length+'</b></span>'+bar(cs.length?ok/cs.length:0)+'</div><div class="ai-evals">'+cs.map((c,i)=>'<div class="ai-ev '+(c[3]?'ok':'bad')+(anim?' rev':'')+'" style="--d:'+(i*0.35)+'s"><div><small>'+L('input')+'</small>'+esc(T(c[0]))+'</div><div><small>'+L('expected')+'</small>'+esc(T(c[1]))+'</div><div><small>'+L('got')+'</small>'+esc(T(c[2]))+'</div><b>'+(c[3]?'✓ '+L('pass'):'✗ '+L('fail'))+'</b></div>').join('')+'</div>'},
  cost(v){const st=api.st;st.calls=st.calls||v.calls||1000;inEl.innerHTML='<div class="ai-ctl"><label><small>'+L('calls')+' <b data-tv>'+st.calls.toLocaleString()+'</b></small><input type="range" min="100" max="100000" step="100" value="'+st.calls+'" data-t aria-label="'+esc(L('calls'))+'"></label></div>';
   const draw=()=>{vz.innerHTML=costHTML(v,st.calls)};inEl.querySelector('[data-t]').addEventListener('input',e=>{st.calls=+e.target.value;inEl.querySelector('[data-tv]').textContent=st.calls.toLocaleString();draw()});draw()}
 };
 api.load=l=>{api.l=l;api.l.v=api.l.v||{}};
 api.show=(k,anim)=>{stop();api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v&&api.l.steps[j].v.mode))j--;const st=api.l.steps[j]||{};const v=Object.assign({},api.l.v||{},st.v||{});api.v=v;api.st={};
  const m=v.mode||'tokens';el.querySelector('.ai').className='ai m-'+m;const red=matchMedia('(prefers-reduced-motion: reduce)').matches;(R[m]||R.tokens)(v,anim&&!red)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.l)api.show(api.k,false)};
 api.lab=(v)=>{api.l={steps:[{v}],v:{}};api.show(0,false)};
 return api}
function legendHTML(){return '<span>'+esc(['Everything here runs in your browser with tiny, inspectable models.','Tudo aqui roda no seu navegador com modelos minúsculos e inspecionáveis.','Todo aquí se ejecuta en tu navegador con modelos diminutos e inspeccionables.'][LI]||'')+'</span>'}
/* ---------- lab ---------- */
function lab(box,C){const D=C.data||{};const modes=D.modes||[];
 box.innerHTML='<div class="ai-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+modes.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '<button type="button" class="btn small ghost" data-a="reset">'+esc(C.t('lab_reset'))+'</button></div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage ai-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));let cur=0;const go=i=>{cur=i;box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(modes[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));box.querySelector('[data-a="reset"]').onclick=()=>go(cur);if(modes.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab,_:{tokenize,lm,dist,vec,cos,kwScores,semScores,chunkText,words}};
})();
