/* Career.Micro engine: a career workbench. Modes: compound learning, T-shaped skills, network reach, branching conversations,
   résumé bullets, keyword match with a job post, rewrites with a checklist, STAR answers, salary negotiation, total
   compensation and the priority matrix. Everything is simulated in the page. Same Scene API as the other .Micro engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const tr=(en,pt,es)=>[en,pt,es][LI];
const n0=x=>Math.round(x).toLocaleString(['en','pt-BR','es'][LI]);
const RO=rows=>'<div class="cr-ro">'+rows.map(([k,v,c])=>'<div class="'+(c||'')+'"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const words=s=>String(s).trim().split(/\s+/).filter(Boolean).length;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* ---------- modes ---------- */
const M={
 growth:{ctl:[['pct',0,3,0.25],['days',30,365,5]],draw(st){const p=+st.pct/100,D=+st.days;const better=Math.pow(1+p,D),worse=Math.pow(1-p,D);const W=600,H=230,P=36;
  const mx=Math.max(better,2);const X=d=>P+d/D*(W-2*P),Y=v=>H-P-v/mx*(H-2*P);let a='',b='';for(let d=0;d<=D;d+=Math.max(1,D/120)){a+=(d?'L':'M')+X(d).toFixed(1)+' '+Y(Math.pow(1+p,d)).toFixed(1);b+=(d?'L':'M')+X(d).toFixed(1)+' '+Y(Math.pow(1-p,d)).toFixed(1)}
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'"/><line class="gd" x1="'+P+'" x2="'+(W-P)+'" y1="'+Y(1)+'" y2="'+Y(1)+'"/><path class="up" d="'+a+'"/><path class="down" d="'+b+'"/>'+
   '<text class="pl" x="'+(W-P)+'" y="'+(Y(better)-8)+'" text-anchor="end">× '+better.toFixed(2)+'</text><text class="pl" x="'+(W-P)+'" y="'+(Y(worse)-8)+'" text-anchor="end">× '+worse.toFixed(2)+'</text><text class="t" x="'+P+'" y="'+(H-P+16)+'">0</text><text class="t" x="'+(W-P)+'" y="'+(H-P+16)+'" text-anchor="end">'+D+' '+tr('days','dias','días')+'</text></svg>';
  return{html:s+RO([[tr('Better each day','Melhor a cada dia','Mejor cada día'),'+'+st.pct+'% → × '+better.toFixed(2),'hi'],[tr('Worse each day','Pior a cada dia','Peor cada día'),'−'+st.pct+'% → × '+worse.toFixed(2),'bad'],[tr('Hours per year at 20 min/day','Horas por ano com 20 min/dia','Horas al año con 20 min/día'),n0(D*20/60)]])}}},
 tshape:{ctl:[['broad',1,8,1],['deep',1,10,1]],draw(st){const b=+st.broad,d=+st.deep;const skills=st.skills||[];const W=600,H=250,cx=300;let s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'">';
  const bw=520/8;for(let i=0;i<8;i++){const on=i<b;const x=40+i*bw;s+='<rect class="'+(on?'br':'e')+'" x="'+x+'" y="20" width="'+(bw-4)+'" height="34" rx="6"/><text class="st" x="'+(x+bw/2-2)+'" y="42" text-anchor="middle">'+esc(T(skills[i])||'')+'</text>'}
  const dx=40+3*bw;for(let j=0;j<10;j++)s+='<rect class="'+(j<d?'dp':'e')+'" x="'+dx+'" y="'+(58+j*18)+'" width="'+(2*bw-4)+'" height="15" rx="3"/>';
  s+='<text class="st" x="'+(dx+bw-2)+'" y="'+(58+10*18+14)+'" text-anchor="middle">'+esc(T(st.core)||'')+'</text></svg>';
  const shape=b>=4&&d>=6?['T-shaped','em T','en T']:d>=6?['I-shaped (specialist)','em I (especialista)','en I (especialista)']:b>=4?['generalist','generalista','generalista']:['just starting','começando','empezando'];
  return{html:s+RO([[tr('Breadth','Amplitude','Amplitud'),b+' / 8'],[tr('Depth','Profundidade','Profundidad'),d+' / 10'],[tr('Profile','Perfil','Perfil'),T(shape),b>=4&&d>=6?'hi':'']])}}},
 reach:{ctl:[['n',20,500,10],['k',20,500,10],['weak',0,100,5]],draw(st){const n=+st.n,k=+st.k,w=+st.weak/100;const second=n*k*0.6;const strong=n*(1-w),weak=n*w;const leads=strong*0.02+weak*0.08;
  const W=600,H=230,cx=150,cy=115;let s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><circle class="r2" cx="'+cx+'" cy="'+cy+'" r="100"/><circle class="r1" cx="'+cx+'" cy="'+cy+'" r="62"/>';
  const m=Math.min(24,Math.round(n/10));for(let i=0;i<m;i++){const a=i/m*2*Math.PI,x=cx+62*Math.cos(a),y=cy+62*Math.sin(a);s+='<line class="lk" x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'"/><circle class="'+(i<m*w?'wk':'sg')+'" cx="'+x+'" cy="'+y+'" r="5"/>'}
  s+='<circle class="me" cx="'+cx+'" cy="'+cy+'" r="11"/><text class="pw" x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle">'+tr('you','você','tú')+'</text>'+
   '<g transform="translate(300,40)"><text class="pl" x="0" y="0">'+tr('1st degree','1º grau','1.er grado')+': '+n0(n)+'</text><text class="pl" x="0" y="34">'+tr('2nd degree','2º grau','2.º grado')+': ≈ '+n0(second)+'</text><text class="t" x="0" y="56">'+tr('(60% of friends-of-friends are new to you)','(60% dos amigos dos amigos são novos para você)','(el 60% de los amigos de amigos son nuevos para ti)')+'</text>'+
   '<circle class="sg" cx="6" cy="86" r="5"/><text class="t" x="18" y="90">'+tr('close ties','laços fortes','lazos fuertes')+'</text><circle class="wk" cx="120" cy="86" r="5"/><text class="t" x="132" y="90">'+tr('weak ties','laços fracos','lazos débiles')+'</text></g></svg>';
  return{html:s+RO([[tr('People one introduction away','Pessoas a uma apresentação de distância','Personas a una presentación'),'≈ '+n0(second),'hi'],[tr('Expected job leads','Indicações de vaga esperadas','Pistas de empleo esperadas'),leads.toFixed(1),'hi'],[tr('from weak ties','vindas de laços fracos','de lazos débiles'),leads?Math.round(weak*0.08/leads*100)+'%':'—']])}}},
 dialog:{ctl:[],draw(st){const tree=st.tree,path=st._path||[];let node=st.start,html='',score=0,maxs=0;
  for(const ch of path){const nd=tree[node];const o=nd.o[ch];html+='<div class="msg them">'+md(T(nd.t))+'</div><div class="msg me">'+md(T(o[0]))+'</div><div class="fb '+(o[2]>0?'good':o[2]<0?'bad':'')+'">'+md(T(o[3]))+'</div>';score+=o[2];maxs+=Math.max(...nd.o.map(x=>x[2]));node=o[1]}
  const nd=tree[node];html+='<div class="msg them">'+md(T(nd.t))+'</div>';
  if(nd.o&&nd.o.length)html+='<div class="opts">'+nd.o.map((o,i)=>'<button type="button" class="opt" data-c="'+i+'">'+md(T(o[0]))+'</button>').join('')+'</div>';
  else html+='<div class="end">'+RO([[tr('Score','Pontuação','Puntuación'),score+' / '+maxs,score===maxs?'hi':score<0?'bad':''],['',tr('Restart to try other answers','Recomece para testar outras respostas','Reinicia para probar otras respuestas')]].filter(r=>r[0]!==''||r[1]))+'<button type="button" class="btn small ghost" data-restart>'+tr('Restart','Recomeçar','Reiniciar')+'</button></div>';
  return{html:'<div class="cr-chat">'+html+'</div>'}},
  bind(root,api){root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{api.st._path=(api.st._path||[]).concat(+b.dataset.c);api.draw(true)});const r=root.querySelector('[data-restart]');if(r)r.onclick=()=>{api.st._path=[];api.draw()}}},
 bullet:{ctl:[],draw(st){const parts=st.parts,on=st._on||st.on||[];const txt=parts.map((p,i)=>T(on.includes(i)?p.on:p.off)).filter(Boolean).join(' ').replace(/\s+([,.;:])/g,'$1');
  const sc=parts.reduce((s,p,i)=>s+(on.includes(i)?1:0),0);
  return{html:'<div class="cr-doc"><small>'+tr('Résumé line','Linha do currículo','Línea del currículum')+'</small><p>'+md(txt)+'</p></div><div class="cr-chk">'+parts.map((p,i)=>'<label><input type="checkbox" data-p="'+i+'"'+(on.includes(i)?' checked':'')+'> '+md(T(p.label))+'</label>').join('')+'</div>'+
   '<div class="cr-meter"><span style="width:'+(sc/parts.length*100)+'%"></span></div>'+RO([[tr('Strength','Força','Fuerza'),sc+' / '+parts.length,sc===parts.length?'hi':''],[tr('Words','Palavras','Palabras'),words(txt)]])}},
  bind(root,api){root.querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{const i=+c.dataset.p;const on=(api.st._on||api.st.on||[]).slice();const j=on.indexOf(i);if(c.checked&&j<0)on.push(i);if(!c.checked&&j>=0)on.splice(j,1);api.st._on=on;api.draw()})}},
 ats:{ctl:[],draw(st){const kw=T(st.keys).split('|');const cv=st._cv!=null?st._cv:T(st.cv);const n=norm(cv);const hit=kw.filter(k=>n.includes(norm(k)));const pct=Math.round(hit.length/kw.length*100);
  return{html:'<div class="cr-two"><div class="cr-doc"><small>'+tr('Job post: key requirements','Vaga: requisitos principais','Oferta: requisitos clave')+'</small><div class="kws">'+kw.map(k=>'<span class="'+(hit.includes(k)?'hit':'')+'">'+esc(k)+'</span>').join('')+'</div></div>'+
   '<div class="cr-doc"><small>'+tr('Your résumé (edit it)','Seu currículo (edite)','Tu currículum (edítalo)')+'</small><textarea data-cv rows="6" spellcheck="false">'+esc(cv)+'</textarea></div></div>'+
   '<div class="cr-meter"><span style="width:'+pct+'%"></span></div>'+RO([[tr('Keyword match','Palavras-chave encontradas','Palabras clave encontradas'),hit.length+' / '+kw.length+' ('+pct+'%)',pct>=70?'hi':pct<40?'bad':''],[tr('Missing','Faltando','Faltan'),esc(kw.filter(k=>!hit.includes(k)).join(', ')||'—')]])}},
  bind(root,api){const t=root.querySelector('[data-cv]');if(!t)return;['keydown','keyup','keypress'].forEach(e=>t.addEventListener(e,x=>x.stopPropagation()));t.oninput=()=>{api.st._cv=t.value;const pos=t.selectionStart;api.draw();const n=api.root.querySelector('[data-cv]');n.focus();n.selectionStart=n.selectionEnd=pos}}},
 rewrite:{ctl:[],draw(st){const fx=st.fixes,on=st._on||st.on||[];let txt=T(st.base);fx.forEach((f,i)=>{if(!on.includes(i))return;if(!T(f.find))txt=txt.trimEnd()+'\n'+T(f.to);else txt=txt.replace(T(f.find),T(f.to))});
  const sc=on.length;return{html:'<div class="cr-two"><div class="cr-doc mail"><small>'+esc(T(st.title)||tr('Draft','Rascunho','Borrador'))+'</small><pre>'+md(txt.trim())+'</pre></div><div class="cr-chk col">'+fx.map((f,i)=>'<label><input type="checkbox" data-p="'+i+'"'+(on.includes(i)?' checked':'')+'> '+md(T(f.label))+'</label>').join('')+'</div></div>'+
   RO([[tr('Fixes applied','Correções aplicadas','Correcciones aplicadas'),sc+' / '+fx.length,sc===fx.length?'hi':''],[tr('Words','Palavras','Palabras'),words(txt)],[tr('Reading time','Tempo de leitura','Tiempo de lectura'),Math.max(1,Math.round(words(txt)/4))+' s']])}},
  bind(root,api){M.bullet.bind(root,api)}},
 star:{ctl:[],draw(st){const P=['S','T','A','R'],N=[tr('Situation','Situação','Situación'),tr('Task','Tarefa','Tarea'),tr('Action','Ação','Acción'),tr('Result','Resultado','Resultado')];const tx=st._tx||st.parts.map(T);
  const w=tx.map(words),tot=w.reduce((a,b)=>a+b,0)||1,secs=Math.round(tot/150*60);const pct=w.map(x=>x/tot*100);
  const tips=[];if(pct[0]+pct[1]>40)tips.push(tr('Too much setup: keep S + T under 30%.','Contexto demais: mantenha S + T abaixo de 30%.','Demasiado contexto: mantén S + T por debajo del 30%.'));if(pct[2]<35)tips.push(tr('Action is the core: say what YOU did.','A ação é o centro: diga o que VOCÊ fez.','La acción es el centro: di lo que TÚ hiciste.'));if(!/\d/.test(tx[3]))tips.push(tr('Add a number to the result.','Coloque um número no resultado.','Añade un número al resultado.'));if(secs>120)tips.push(tr('Over 2 minutes: trim it.','Mais de 2 minutos: enxugue.','Más de 2 minutos: recórtalo.'));
  return{html:'<div class="cr-star">'+P.map((p,i)=>'<label><b>'+p+'</b><span>'+N[i]+'</span><textarea data-i="'+i+'" rows="2" spellcheck="false">'+esc(tx[i])+'</textarea></label>').join('')+'</div>'+
   '<div class="cr-bar">'+P.map((p,i)=>'<span class="b'+i+'" style="width:'+pct[i]+'%">'+(pct[i]>8?p:'')+'</span>').join('')+'</div>'+
   RO([[tr('Speaking time','Tempo de fala','Tiempo de habla'),'≈ '+secs+' s',secs>=60&&secs<=120?'hi':''],[tr('Action share','Parte da ação','Parte de la acción'),Math.round(pct[2])+'%',pct[2]>=35?'hi':'bad']])+(tips.length?'<ul class="tips">'+tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p class="ok">✓ '+tr('Balanced answer.','Resposta equilibrada.','Respuesta equilibrada.')+'</p>')}},
  bind(root,api){root.querySelectorAll('textarea[data-i]').forEach(t=>{['keydown','keyup','keypress'].forEach(e=>t.addEventListener(e,x=>x.stopPropagation()));t.oninput=()=>{const tx=api.st._tx||api.st.parts.map(T);tx[+t.dataset.i]=t.value;api.st._tx=tx;const i=+t.dataset.i,pos=t.selectionStart;api.draw();const n=api.root.querySelector('textarea[data-i="'+i+'"]');n.focus();n.selectionStart=n.selectionEnd=pos}})}},
 offer:{ctl:[['ask',3000,12000,100],['batna',0,12000,100]],draw(st){const p25=+st.p25,p50=+st.p50,p75=+st.p75,budget=+st.budget,first=+st.first,ask=+st.ask,b=+st.batna;const lo=p25*0.7,hi=p75*1.3;const X=v=>30+(v-lo)/(hi-lo)*540;
  let res,cls;if(ask>budget*1.15){res=tr('Too far above their range: they walk away.','Muito acima da faixa deles: desistem.','Demasiado por encima de su rango: se retiran.');cls='bad'}else{const fin=Math.min(budget,Math.round((ask+first)/2/100)*100);const got=Math.max(fin,first);res=fin>=b?tr('Deal at ','Acordo em ','Acuerdo en ')+n0(got)+(got>first?' (+'+n0(got-first)+')':''):tr('Their best (','O melhor deles (','Lo mejor de ellos (')+n0(Math.min(budget,ask))+tr(') is below your alternative: decline.',') fica abaixo da sua alternativa: recuse.',') está por debajo de tu alternativa: rechaza.');cls=fin>=b?'good':'bad'}
  const s='<svg class="cr-svg" viewBox="0 0 600 150"><rect class="rng" x="'+X(p25)+'" y="40" width="'+(X(p75)-X(p25))+'" height="30" rx="6"/><line class="med" x1="'+X(p50)+'" x2="'+X(p50)+'" y1="34" y2="76"/>'+
   '<text class="t" x="'+X(p25)+'" y="102" text-anchor="middle">p25 '+n0(p25)+'</text><text class="t" x="'+X(p50)+'" y="88" text-anchor="middle">'+tr('median','mediana','mediana')+' '+n0(p50)+'</text><text class="t" x="'+X(p75)+'" y="102" text-anchor="middle">p75 '+n0(p75)+'</text>'+
   '<path class="mk off" d="M'+X(first)+' 112l-7 12h14z"/><text class="t" x="'+X(first)+'" y="140" text-anchor="middle">'+tr('offer','oferta','oferta')+' '+n0(first)+'</text>'+
   '<path class="mk ask" d="M'+X(ask)+' 26l-7 -12h14z"/><text class="pl" x="'+X(ask)+'" y="10" text-anchor="middle">'+tr('your ask','seu pedido','tu petición')+' '+n0(ask)+'</text>'+(b?'<line class="bat" x1="'+X(b)+'" x2="'+X(b)+'" y1="40" y2="110"/><text class="t" x="'+X(b)+'" y="124" text-anchor="middle">BATNA</text>':'')+'</svg>';
  return{html:s+'<p class="cr-res '+cls+'">'+esc(res)+'</p>'+RO([[tr('Market range','Faixa de mercado','Rango de mercado'),n0(p25)+' – '+n0(p75)],[tr('Your ask vs median','Seu pedido vs mediana','Tu petición vs mediana'),(ask>=p50?'+':'')+Math.round((ask/p50-1)*100)+'%'],[tr('Your walk-away point','Seu ponto de desistência','Tu punto de retirada'),b?n0(b):'—']])}}},
 comp:{ctl:[['A_sal',3000,12000,100],['B_sal',3000,12000,100]],draw(st){const pk=k=>({sal:+st[k+'_sal']*13,bonus:+st[k+'_sal']*(+st[k+'_bonus']||0),ben:+st[k+'_ben']*12,hours:+st[k+'_hours']});
  const A=pk('A'),B=pk('B');const tot=o=>o.sal+o.bonus+o.ben;const mx=Math.max(tot(A),tot(B));const hr=o=>tot(o)/(o.hours*48);
  const bar=(o,y,lab)=>{const s1=o.sal/mx*440,s2=o.bonus/mx*440,s3=o.ben/mx*440;return '<text class="pl" x="10" y="'+(y+20)+'">'+lab+'</text><rect class="c1" x="60" y="'+y+'" width="'+s1+'" height="30"/><rect class="c2" x="'+(60+s1)+'" y="'+y+'" width="'+s2+'" height="30"/><rect class="c3" x="'+(60+s1+s2)+'" y="'+y+'" width="'+s3+'" height="30"/><text class="pl" x="'+(66+s1+s2+s3)+'" y="'+(y+20)+'">'+n0(tot(o))+'</text>'};
  const s='<svg class="cr-svg" viewBox="0 0 600 140">'+bar(A,20,'A')+bar(B,70,'B')+'<rect class="c1" x="60" y="118" width="12" height="12"/><text class="t" x="78" y="128">'+tr('salary ×13','salário ×13','salario ×13')+'</text><rect class="c2" x="190" y="118" width="12" height="12"/><text class="t" x="208" y="128">'+tr('bonus','bônus','bonus')+'</text><rect class="c3" x="290" y="118" width="12" height="12"/><text class="t" x="308" y="128">'+tr('benefits ×12','benefícios ×12','beneficios ×12')+'</text></svg>';
  return{html:s+RO([['A: '+tr('per year','por ano','al año'),n0(tot(A)),tot(A)>=tot(B)?'hi':''],['B: '+tr('per year','por ano','al año'),n0(tot(B)),tot(B)>tot(A)?'hi':''],['A: '+tr('per hour worked','por hora trabalhada','por hora trabajada'),n0(hr(A)),hr(A)>=hr(B)?'hi':''],['B: '+tr('per hour worked','por hora trabalhada','por hora trabajada'),n0(hr(B)),hr(B)>hr(A)?'hi':'']])}}},
 matrix:{ctl:[],draw(st){const tasks=st.tasks,pl=st._pl||{};const Q=[[tr('Do now','Faça agora','Hazlo ya'),'u i'],[tr('Schedule','Agende','Agéndalo'),'i'],[tr('Delegate','Delegue','Delega'),'u'],[tr('Drop','Elimine','Elimínalo'),'']];
const correct=t=>t.i?(t.u?0:1):(t.u?2:3);
  let right=0,done=0;const cells=[0,1,2,3].map(q=>'<div class="q q'+q+'"><small>'+esc(Q[q][0])+'</small>'+tasks.map((t,i)=>pl[i]===q?'<button type="button" class="tk '+(correct(t)===q?'ok':'no')+'" data-t="'+i+'">'+esc(T(t.t))+'</button>':'').join('')+'</div>').join('');
  tasks.forEach((t,i)=>{if(pl[i]!=null){done++;if(correct(t)===pl[i])right++}});
  const pool=tasks.map((t,i)=>pl[i]==null?'<button type="button" class="tk" data-t="'+i+'">'+esc(T(t.t))+'</button>':'').join('');
  return{html:'<div class="cr-pool"><small>'+tr('Click a task, then a box','Clique numa tarefa e depois num quadro','Haz clic en una tarea y luego en un cuadro')+'</small>'+(pool||'<i>✓</i>')+'</div><div class="cr-mx"><span class="ah">'+tr('urgent','urgente','urgente')+'</span><span class="ah">'+tr('not urgent','não urgente','no urgente')+'</span>'+cells+'<span class="av">'+tr('important','importante','importante')+'</span><span class="av b">'+tr('not important','não importante','no importante')+'</span></div>'+
   RO([[tr('Placed','Colocadas','Colocadas'),done+' / '+tasks.length],[tr('Correct','Certas','Correctas'),right+' / '+done,done&&right===done?'hi':right<done?'bad':'']])}},
  bind(root,api){let sel=null;const pl=api.st._pl||(api.st._pl={});root.querySelectorAll('[data-t]').forEach(b=>b.onclick=e=>{e.stopPropagation();root.querySelectorAll('[data-t]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.t});
   root.querySelectorAll('.q').forEach((q,i)=>q.onclick=()=>{if(sel==null)return;pl[sel]=i;api.draw()});root.querySelector('.cr-pool').onclick=()=>{if(sel!=null){delete pl[sel];api.draw()}}}}
};
function computeStates(l){return l.steps.map(()=>({}))}
function Scene(el){
 el.innerHTML='<div class="cr"><div class="cr-ctl"></div><div class="cr-main" aria-live="polite"></div></div>';
 const ctl=el.querySelector('.cr-ctl'),main=el.querySelector('.cr-main');
 const api={l:null,k:0,st:null,timer:null,_pl:false,paused:false,root:main};

 function controls(){const Md=M[api.st.m];if(!Md){ctl.innerHTML='';return}const LB={pct:'%',days:tr('days','dias','días'),broad:tr('breadth','amplitude','amplitud'),deep:tr('depth','profundidade','profundidad'),n:tr('contacts','contatos','contactos'),k:tr('their contacts','contatos deles','sus contactos'),weak:tr('% weak ties','% laços fracos','% lazos débiles'),ask:tr('your ask','seu pedido','tu petición'),batna:'BATNA',A_sal:tr('A salary','salário A','salario A'),B_sal:tr('B salary','salário B','salario B')};
  ctl.innerHTML=Md.ctl.map(c=>'<label><span>'+esc(LB[c[0]]||c[0])+'</span><input type="range" data-k="'+c[0]+'" min="'+c[1]+'" max="'+c[2]+'" step="'+c[3]+'" value="'+api.st[c[0]]+'"><b>'+n0(+api.st[c[0]]*(c[3]<1?100:1)/(c[3]<1?100:1))+'</b></label>').join('');
  ctl.querySelectorAll('[data-k]').forEach(i=>{['keydown','keyup','keypress'].forEach(t=>i.addEventListener(t,e=>e.stopPropagation()));i.oninput=()=>{stop();api.st[i.dataset.k]=+i.value;i.parentNode.querySelector('b').textContent=i.step<1?(+i.value).toFixed(2):n0(+i.value);draw()}})}
 function draw(){const Md=M[api.st.m];if(!Md){main.innerHTML='';return}main.innerHTML=Md.draw(api.st).html;if(Md.bind)Md.bind(main,api)}
 api.draw=draw;
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 function load(v,anim){stop();api.st=JSON.parse(JSON.stringify(v));controls();draw();const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auto=api.st.auto;if(!auto||!auto.length)return;if(!anim||red){if(api.st.m==='dialog')api.st._path=auto.slice();else api.st._on=auto.slice();draw();return}api._pl=true;let i=0;const Md=M[api.st.m];
  const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}if(i>=auto.length){api._pl=false;return}const a=auto[i++];
   if(api.st.m==='dialog')api.st._path=(api.st._path||[]).concat(a);else{const on=(api.st._on||[]).slice();on.push(a);api.st._on=on}draw();api.timer=setTimeout(go,900)};
  if(api.st.m!=='dialog')api.st._on=[];draw();api.timer=setTimeout(go,700)}
 api.load=l=>{api.l=l};
 api.show=(k,anim)=>{api.paused=false;api.k=k;let j=k;while(j>0&&!((api.l.steps[j]||{}).v))j--;load(Object.assign({},api.l.v||{},(api.l.steps[j]||{}).v||{}),anim)};
 api.replay=()=>api.show(api.k,true);
 api.pause=()=>{if(!api._pl&&!api.paused)return;if(api.paused){api.paused=false;const r=api.resume;api.resume=null;r&&r()}else{api.paused=true;clearTimeout(api.timer)}};
 Object.defineProperty(api,'playing',{get(){return api._pl&&!api.paused}});
 api.redraw=()=>{if(api.st){controls();draw()}};
 api.lab=v=>{api.l=null;load(v,false)};
 return api}
function legendHTML(){return '<span>'+esc(tr('Everything here responds: move sliders, tick fixes, edit text and choose answers.','Tudo aqui responde: mexa nos controles, marque correções, edite textos e escolha respostas.','Todo aquí responde: mueve controles, marca correcciones, edita textos y elige respuestas.'))+'</span>'}
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="cr-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage cr-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(ex[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab};
})();
