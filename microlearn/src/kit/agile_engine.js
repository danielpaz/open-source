/* Agile.Micro engine: a project-management workbench. Modes: iron triangle, value over time, risk matrix, work breakdown,
   Gantt with critical path, three-point estimates, sorting into buckets, the Scrum sprint calendar, story rewrites,
   burndown, a Kanban board with WIP limits, Little's law, bottlenecks, cost of delay, planning poker, velocity,
   Monte Carlo forecasts and branching conversations. Everything is simulated in the page. Same Scene API as the other engines. */
window.EN=(function(){
'use strict';
let LI=0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=v=>v==null?'':Array.isArray(v)?(v[LI]!=null?v[LI]:v[0]):String(v);
const tr=(en,pt,es)=>[en,pt,es][LI];
const loc=()=>['en','pt-BR','es'][LI];
const n0=x=>Math.round(x).toLocaleString(loc());
const n1=x=>(+x).toLocaleString(loc(),{maximumFractionDigits:1});
const RO=rows=>'<div class="cr-ro">'+rows.map(([k,v,c])=>'<div class="'+(c||'')+'"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const words=s=>String(s).trim().split(/\s+/).filter(Boolean).length;
const rng=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pctl=(arr,p)=>{const s=arr.slice().sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(p*s.length))]};
const W=600;
/* ---------- modes ---------- */
const M={
 triangle:{ctl:[['scope',5,60,5],['people',1,10,1],['deadline',4,30,1]],draw(st){const sc=+st.scope,pp=+st.people,dl=+st.deadline,cpw=+st.cpw||2000;
  const eff=pp*(1-0.05*(pp-1)),wk=sc/eff,cost=pp*wk*cpw,late=wk>dl,fit=Math.floor(eff*dl);
  const A=[300,22],B=[90,200],C=[510,200];
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' 230"><path class="tri" d="M'+A+'L'+B+'L'+C+'Z"/>'+
   '<circle class="vx" cx="'+A[0]+'" cy="'+A[1]+'" r="9"/><circle class="vx'+(late?' bad':'')+'" cx="'+B[0]+'" cy="'+B[1]+'" r="9"/><circle class="vx" cx="'+C[0]+'" cy="'+C[1]+'" r="9"/>'+
   '<text class="pl" x="'+(A[0]+16)+'" y="'+(A[1]+5)+'">'+tr('Scope','Escopo','Alcance')+': '+sc+' '+tr('features','funcionalidades','funcionalidades')+'</text>'+
   '<text class="pl" x="'+(B[0]-10)+'" y="'+(B[1]+26)+'">'+tr('Time','Prazo','Plazo')+': '+n1(wk)+' '+tr('wk','sem','sem')+'</text>'+
   '<text class="pl" x="'+(C[0]+10)+'" y="'+(C[1]+26)+'" text-anchor="end">'+tr('Cost','Custo','Coste')+': '+n0(cost)+'</text>'+
   '<text class="t" x="300" y="140" text-anchor="middle">'+tr('quality in the middle','qualidade no meio','calidad en el centro')+'</text></svg>';
  return{html:s+'<p class="cr-res '+(late?'bad':'good')+'">'+(late?tr('Late: it needs ','Atrasado: precisa de ','Tarde: necesita ')+n1(wk)+tr(' weeks. By the deadline you can deliver ',' semanas. Até o prazo dá para entregar ',' semanas. Para el plazo puedes entregar ')+fit+' / '+sc+'.':tr('Fits the deadline with ','Cabe no prazo com ','Cabe en el plazo con ')+n1(dl-wk)+tr(' weeks to spare.',' semanas de folga.',' semanas de margen.'))+'</p>'+
   RO([[tr('Output per week','Entrega por semana','Entrega por semana'),n1(eff),''],[tr('Per person','Por pessoa','Por persona'),n1(eff/pp),pp>5?'bad':''],[tr('Cost (team × weeks)','Custo (time × semanas)','Coste (equipo × semanas)'),n0(cost)]])}}},
 value:{ctl:[['change',0,60,5]],draw(st){const ch=+st.change/100,N=12;const wf=[],ag=[];let a=0;
  for(let m=0;m<=N;m++){wf.push(m<N?0:100*(1-ch*0.8));if(m>0)a+=100/N*(1-ch*0.1);ag.push(a)}
  const P=40,H=230,X=m=>P+m/N*(W-2*P),Y=v=>H-P-v/100*(H-2*P);
  const path=arr=>arr.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  const wfp='M'+X(0)+' '+Y(0)+'L'+X(N-0.02)+' '+Y(0)+'L'+X(N)+' '+Y(wf[N]);
  const area=arr=>arr.reduce((s,v)=>s+v,0)/N;
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'"/><line class="ax" x1="'+P+'" x2="'+P+'" y1="'+P/2+'" y2="'+(H-P)+'"/>'+
   '<path class="down" d="'+wfp+'"/><path class="up" d="'+path(ag)+'"/>'+
   '<text class="pl" x="'+(X(N)-4)+'" y="'+(Y(ag[N])-8)+'" text-anchor="end">'+tr('iterative','iterativo','iterativo')+' '+n0(ag[N])+'%</text>'+
   '<text class="pl wf" x="'+(X(N)-4)+'" y="'+(Y(wf[N])+18)+'" text-anchor="end">'+tr('one big delivery','entrega única','entrega única')+' '+n0(wf[N])+'%</text>'+
   '<text class="t" x="'+P+'" y="'+(H-P+16)+'">0</text><text class="t" x="'+(W-P)+'" y="'+(H-P+16)+'" text-anchor="end">'+N+' '+tr('months','meses','meses')+'</text><text class="t" x="'+(P+4)+'" y="'+(P/2+10)+'">'+tr('value in use','valor em uso','valor en uso')+'</text></svg>';
  return{html:s+RO([[tr('Value in use at month 6','Valor em uso no mês 6','Valor en uso en el mes 6'),n0(ag[6])+'% vs '+n0(wf[6])+'%','hi'],[tr('Average value over the year','Valor médio no ano','Valor medio en el año'),n0(area(ag))+'% vs '+n0(area(wf))+'%'],[tr('Requirements that changed','Requisitos que mudaram','Requisitos que cambiaron'),st.change+'%',ch>0.3?'bad':'']])}}},
 risk:{ctl:[],draw(st){const R=st.risks,on=st._on||st.on||[];const pos=(r,i)=>{const m=on.includes(i)&&r.m;return{p:Math.max(1,r.p-(m?m.dp||0:0)),i:Math.max(1,r.i-(m?m.di||0:0))}};
  const C=34,X0=118,Y0=20;let s='<svg class="cr-svg" viewBox="0 0 '+W+' 230">';
  for(let p=1;p<=5;p++)for(let i=1;i<=5;i++){const e=p*i;s+='<rect class="hm h'+(e>=15?3:e>=8?2:e>=4?1:0)+'" x="'+(X0+(i-1)*C)+'" y="'+(Y0+(5-p)*C)+'" width="'+(C-2)+'" height="'+(C-2)+'" rx="4"/>'}
  R.forEach((r,k)=>{const q=pos(r,k);const x=X0+(q.i-1)*C+C/2-1+((k%3)-1)*7,y=Y0+(5-q.p)*C+C/2-1+(Math.floor(k/3)%2?6:-4);s+='<circle class="dot" cx="'+x+'" cy="'+y+'" r="9"/><text class="dn" x="'+x+'" y="'+(y+4)+'" text-anchor="middle">'+(k+1)+'</text>'});
  s+='<text class="t" x="'+(X0+2.5*C)+'" y="'+(Y0+5*C+16)+'" text-anchor="middle">'+tr('impact →','impacto →','impacto →')+'</text><text class="t" x="'+(X0-10)+'" y="'+(Y0+2.5*C)+'" text-anchor="end">'+tr('probability','probabilidade','probabilidad')+'</text><text class="t" x="'+(X0-10)+'" y="'+(Y0+2.5*C+14)+'" text-anchor="end">↑</text>';
  let tot0=0,tot=0;R.forEach((r,k)=>{tot0+=r.p*r.i;const q=pos(r,k);tot+=q.p*q.i});
  s+='<g transform="translate(310,24)">'+R.map((r,k)=>{const q=pos(r,k);return '<text class="pl" x="0" y="'+(k*30)+'">'+(k+1)+'. '+esc(T(r.t))+'</text><text class="t" x="0" y="'+(k*30+14)+'">P'+q.p+' × I'+q.i+' = '+q.p*q.i+'</text>'}).join('')+'</g></svg>';
  const chk='<div class="cr-chk col">'+R.map((r,k)=>r.m?'<label><input type="checkbox" data-p="'+k+'"'+(on.includes(k)?' checked':'')+'> '+(k+1)+'. '+md(T(r.m.t))+'</label>':'').join('')+'</div>';
  return{html:s+chk+RO([[tr('Total exposure','Exposição total','Exposición total'),tot+(tot!==tot0?' ('+tr('was','era','era')+' '+tot0+')':''),tot<tot0?'hi':''],[tr('Red-zone risks','Riscos na zona vermelha','Riesgos en zona roja'),R.filter((r,k)=>{const q=pos(r,k);return q.p*q.i>=15}).length]])}},
  bind(root,api){bindChecks(root,api)}},
 wbs:{ctl:[],draw(st){const open=st._open||st.open||[];let rows='',leaves=0,big=0,depth=0;
  const sum=n=>n.c?n.c.reduce((a,c)=>a+sum(c),0):(+n.h||0);
  const walk=(n,path,d)=>{const has=!!n.c,isOpen=open.includes(path)||d===0;depth=Math.max(depth,d);
   if(!has){leaves++;if(n.h>80)big++}
   rows+='<div class="wb" style="padding-left:'+(d*20)+'px">'+(has?'<button type="button" class="tg" data-o="'+path+'">'+(isOpen?'▾':'▸')+'</button>':'<span class="lf">•</span>')+'<span class="nm'+(d===0?' root':'')+'">'+esc(T(n.t))+'</span><b class="'+(!has&&n.h>80?'big':'')+'">'+n0(sum(n))+' h</b></div>';
   if(has&&isOpen)n.c.forEach((c,i)=>walk(c,path+'.'+i,d+1))};
  const cnt=n=>n.c?n.c.reduce((a,c)=>a+cnt(c),0):1;walk(st.tree,'0',0);
  return{html:'<div class="ag-wbs">'+rows+'</div>'+RO([[tr('Total effort','Esforço total','Esfuerzo total'),n0(sum(st.tree))+' h','hi'],[tr('Work packages','Pacotes de trabalho','Paquetes de trabajo'),cnt(st.tree)],[tr('Packages over 80 h','Pacotes acima de 80 h','Paquetes de más de 80 h'),(function(){let b=0;const f=n=>{if(n.c)n.c.forEach(f);else if(n.h>80)b++};f(st.tree);return b})(),'']])}},
  bind(root,api){root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=(api.st._open||api.st.open||[]).slice();const p=b.dataset.o,j=o.indexOf(p);if(j>=0)o.splice(j,1);else o.push(p);api.st._open=o;api.draw()})}},
 gantt:{ctl:[['extra',0,10,1]],draw(st){const ts=st.tasks,sel=st._sel!=null?st._sel:(st.sel||0),ex=+st.extra||0;
  const d=ts.map((t,i)=>+t.d+(i===sel?ex:0)),n=ts.length,ES=[],EF=[];
  for(let i=0;i<n;i++){ES[i]=Math.max(0,...(ts[i].dep||[]).map(j=>EF[j]));EF[i]=ES[i]+d[i]}
  const end=Math.max(...EF),LF=Array(n).fill(end),LS=[];
  for(let i=n-1;i>=0;i--){ts.forEach((t,k)=>{if((t.dep||[]).includes(i))LF[i]=Math.min(LF[i],LS[k])});LS[i]=LF[i]-d[i]}
  const sl=ES.map((e,i)=>LS[i]-e),crit=sl.map(x=>x===0);
  const RH=28,X0=150,sc=(W-X0-20)/Math.max(end,1),H=n*RH+40;
  let s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'">';
  for(let k=0;k<=end;k+=Math.max(1,Math.ceil(end/12)))s+='<line class="gd2" x1="'+(X0+k*sc)+'" x2="'+(X0+k*sc)+'" y1="10" y2="'+(n*RH+14)+'"/><text class="t" x="'+(X0+k*sc)+'" y="'+(n*RH+30)+'" text-anchor="middle">'+k+'</text>';
  ts.forEach((t,i)=>{(t.dep||[]).forEach(j=>{const x1=X0+EF[j]*sc,y1=14+j*RH+10,x2=X0+ES[i]*sc,y2=14+i*RH+10;s+='<path class="dep" d="M'+x1+' '+y1+'C'+(x1+14)+' '+y1+' '+(x2-14)+' '+y2+' '+x2+' '+y2+'"/>'})});
  ts.forEach((t,i)=>{const y=14+i*RH;s+='<text class="pl'+(i===sel?' sel':'')+'" x="6" y="'+(y+15)+'">'+esc(T(t.t))+'</text>'+(sl[i]>0?'<rect class="slk" x="'+(X0+EF[i]*sc)+'" y="'+(y+6)+'" width="'+(sl[i]*sc)+'" height="9" rx="2"/>':'')+
   '<rect class="gb'+(crit[i]?' cp':'')+(i===sel?' sel':'')+'" data-s="'+i+'" x="'+(X0+ES[i]*sc)+'" y="'+(y+2)+'" width="'+Math.max(3,d[i]*sc-2)+'" height="18" rx="4"/><text class="bl" x="'+(X0+ES[i]*sc+6)+'" y="'+(y+15)+'">'+d[i]+'</text>'});
  s+='</svg>';
  return{html:'<p class="hint">'+tr('Click a bar to choose the task the slider delays.','Clique numa barra para escolher a tarefa que o controle atrasa.','Haz clic en una barra para elegir la tarea que retrasa el control.')+'</p>'+s+RO([[tr('Project length','Duração do projeto','Duración del proyecto'),end+' '+tr('days','dias','días'),ex&&crit[sel]?'bad':'hi'],[tr('Critical path','Caminho crítico','Ruta crítica'),ts.map((t,i)=>crit[i]?esc(T(t.s||t.t)):null).filter(Boolean).join(' → ')],[tr('Slack of','Folga de','Holgura de')+' '+esc(T(ts[sel].s||ts[sel].t)),sl[sel]+' '+tr('days','dias','días'),sl[sel]===0?'bad':'']])}},
  bind(root,api){root.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{api.st._sel=+b.dataset.s;api.st.extra=0;api.redraw()})}},
 pert:{ctl:[['o',1,30,1],['ml',1,40,1],['p',2,80,1]],draw(st){let o=+st.o,m=Math.max(o,+st.ml),p=Math.max(m+1,+st.p);
  const mean=(o+4*m+p)/6,sd=(p-o)/6,a=1+4*(m-o)/(p-o),b=1+4*(p-m)/(p-o);
  const P=40,H=210,X=v=>P+(v-o)/(p-o)*(W-2*P);let pts=[],mx=0;
  for(let k=0;k<=100;k++){const x=k/100,y=Math.pow(Math.max(x,1e-6),a-1)*Math.pow(Math.max(1-x,1e-6),b-1);pts.push([o+x*(p-o),y]);mx=Math.max(mx,y)}
  const Y=y=>H-P-y/mx*(H-2*P-10);
  const area='M'+X(o)+' '+(H-P)+pts.map(q=>'L'+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('')+'L'+X(p)+' '+(H-P)+'Z';
  const mk=(v,lab,c)=>'<line class="'+c+'" x1="'+X(v)+'" x2="'+X(v)+'" y1="'+(P/2)+'" y2="'+(H-P)+'"/><text class="t" x="'+X(v)+'" y="'+(c==='m85'?P/2-4:H-P+16)+'" text-anchor="middle">'+lab+'</text>';
  const p85=Math.min(p,mean+sd);
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><path class="dist" d="'+area+'"/>'+mk(o,'O '+o,'mo')+mk(m,'M '+m,'mm')+mk(p,'P '+p,'mo')+mk(mean,'',' mean')+mk(p85,'85% ≈ '+n1(p85),'m85')+'</svg>';
  return{html:s+RO([[tr('Expected (O + 4M + P) / 6','Esperado (O + 4M + P) / 6','Esperado (O + 4M + P) / 6'),n1(mean)+' '+tr('days','dias','días'),'hi'],[tr('Standard deviation (P − O) / 6','Desvio-padrão (P − O) / 6','Desviación típica (P − O) / 6'),n1(sd)],[tr('Safer commitment (≈ 85%)','Compromisso mais seguro (≈ 85%)','Compromiso más seguro (≈ 85%)'),n1(p85)+' '+tr('days','dias','días')],[tr('Most likely alone','Só o mais provável','Solo el más probable'),m+' '+tr('days','dias','días'),mean>m+0.5?'bad':'']])}}},
 sort:{ctl:[],draw(st){const B=st.buckets,it=st.items,pl=st._pl||(st.solved?Object.fromEntries(it.map((x,i)=>[i,x.c])):{});
  let right=0,done=0;it.forEach((x,i)=>{if(pl[i]!=null){done++;if(pl[i]===x.c)right++}});
  const pool=it.map((x,i)=>pl[i]==null?'<button type="button" class="tk" data-t="'+i+'">'+md(T(x.t))+'</button>':'').join('');
  const cols=B.map((b,q)=>'<div class="q"><small>'+esc(T(b))+'</small>'+it.map((x,i)=>pl[i]===q?'<button type="button" class="tk '+(x.c===q?'ok':'no')+'" data-t="'+i+'" title="'+esc(T(x.w||''))+'">'+md(T(x.t))+'</button>'+(x.c!==q&&x.w?'<span class="why">'+md(T(x.w))+'</span>':''):'').join('')+'</div>').join('');
  return{html:'<div class="cr-pool"><small>'+tr('Click an item, then a column','Clique num item e depois numa coluna','Haz clic en un elemento y luego en una columna')+'</small>'+(pool||'<i>✓</i>')+'</div><div class="ag-cols" style="grid-template-columns:repeat('+B.length+',1fr)">'+cols+'</div>'+
   RO([[tr('Placed','Colocados','Colocados'),done+' / '+it.length],[tr('Correct','Certos','Correctos'),right+' / '+done,done&&right===done?'hi':right<done?'bad':'']])}},
  bind(root,api){let sel=null;if(!api.st._pl)api.st._pl=api.st.solved?Object.fromEntries(api.st.items.map((x,i)=>[i,x.c])):{};const pl=api.st._pl;
   root.querySelectorAll('[data-t]').forEach(b=>b.onclick=e=>{e.stopPropagation();root.querySelectorAll('[data-t]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.t});
   root.querySelectorAll('.ag-cols .q').forEach((q,i)=>q.onclick=()=>{if(sel==null)return;pl[sel]=i;api.draw()});root.querySelector('.cr-pool').onclick=()=>{if(sel!=null){delete pl[sel];api.draw()}}}},
 cycle:{ctl:[['weeks',1,4,1]],draw(st){const w=+st.weeks,days=w*5,hl=st.hl;
  const E=[['plan',tr('Sprint Planning','Sprint Planning','Sprint Planning'),2*w,tr('what and how','o quê e como','qué y cómo')],['daily',tr('Daily Scrum','Daily Scrum','Daily Scrum'),0.25,tr('15 min a day','15 min por dia','15 min al día')],['review',tr('Sprint Review','Sprint Review','Sprint Review'),w,tr('show the increment','mostrar o incremento','mostrar el incremento')],['retro',tr('Retrospective','Retrospectiva','Retrospectiva'),0.75*w,tr('improve how we work','melhorar como trabalhamos','mejorar cómo trabajamos')]];
  const X0=40,cw=(W-80)/days;let s='<svg class="cr-svg" viewBox="0 0 '+W+' 200">';
  for(let d=0;d<days;d++){const x=X0+d*cw;s+='<rect class="day" x="'+(x+1)+'" y="50" width="'+(cw-2)+'" height="60" rx="4"/><text class="t" x="'+(x+cw/2)+'" y="125" text-anchor="middle">'+(d+1)+'</text>';
   s+='<circle class="ev'+(hl==='daily'?' on':'')+'" cx="'+(x+cw/2)+'" cy="80" r="'+Math.min(7,cw/4)+'"/>'}
  s+='<rect class="ev'+(hl==='plan'?' on':'')+'" x="'+(X0+1)+'" y="52" width="'+Math.max(6,cw*0.45)+'" height="56" rx="3"/>';
  s+='<rect class="ev'+(hl==='review'?' on':'')+'" x="'+(X0+days*cw-cw*0.55)+'" y="52" width="'+(cw*0.25)+'" height="56" rx="3"/><rect class="ev'+(hl==='retro'?' on':'')+'" x="'+(X0+days*cw-cw*0.28)+'" y="52" width="'+(cw*0.25)+'" height="56" rx="3"/>';
  s+='<text class="pl" x="'+X0+'" y="34">'+tr('Sprint of ','Sprint de ','Sprint de ')+w+' '+tr(w>1?'weeks':'week',w>1?'semanas':'semana',w>1?'semanas':'semana')+'</text><text class="t" x="'+(W-40)+'" y="34" text-anchor="end">'+tr('Product Backlog → Sprint Backlog → Increment','Product Backlog → Sprint Backlog → Incremento','Product Backlog → Sprint Backlog → Incremento')+'</text></svg>';
  const tot=E.reduce((a,e)=>a+(e[0]==='daily'?e[2]*days:e[2]),0);
  return{html:s+'<div class="ag-ev">'+E.map(e=>'<div class="'+(hl===e[0]?'on':'')+'"><b>'+esc(e[1])+'</b><span>'+(e[0]==='daily'?'':tr('up to ','até ','hasta ')+n1(e[2])+' h · ')+esc(e[3])+'</span></div>').join('')+'</div>'+
   RO([[tr('Event time in the sprint','Tempo de eventos na sprint','Tiempo de eventos en el sprint'),n1(tot)+' h'],[tr('Share of an 8 h × '+days+'-day sprint','Parte de uma sprint de '+days+' dias × 8 h','Parte de un sprint de '+days+' días × 8 h'),n1(tot/(days*8)*100)+'%','hi']])}}},
 rewrite:{ctl:[],draw(st){const fx=st.fixes,on=st._on||st.on||[];let txt=T(st.base);fx.forEach((f,i)=>{if(!on.includes(i))return;if(!T(f.find))txt=txt.trimEnd()+'\n'+T(f.to);else txt=txt.replace(T(f.find),T(f.to))});
  const sc=on.length;return{html:'<div class="cr-two"><div class="cr-doc mail"><small>'+esc(T(st.title)||tr('Draft','Rascunho','Borrador'))+'</small><pre>'+md(txt.trim())+'</pre></div><div class="cr-chk col">'+fx.map((f,i)=>'<label><input type="checkbox" data-p="'+i+'"'+(on.includes(i)?' checked':'')+'> '+md(T(f.label))+'</label>').join('')+'</div></div>'+
   RO([[tr('Fixes applied','Correções aplicadas','Correcciones aplicadas'),sc+' / '+fx.length,sc===fx.length?'hi':''],[tr('Words','Palavras','Palabras'),words(txt)]])}},
  bind(root,api){bindChecks(root,api)}},
 burndown:{ctl:[['cap',2,8,1],['addDay',0,9,1],['add',0,20,2]],draw(st){const D=+st.days||10,S0=+st.scope,cap=+st.cap,ad=+st.addDay,add=+st.add;const r=rng(st.seed||7);
  let rem=[S0],scope=[S0],left=S0,sc=S0;for(let d=1;d<=D;d++){if(ad&&d===ad){left+=add;sc+=add}left=Math.max(0,left-cap*(0.6+0.7*r()));rem.push(left);scope.push(sc)}
  const P=40,H=230,mx=Math.max(...scope),X=d=>P+d/D*(W-2*P),Y=v=>H-P-v/mx*(H-2*P);
  const line=a=>a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  const s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'"/><line class="ax" x1="'+P+'" x2="'+P+'" y1="'+(P/2)+'" y2="'+(H-P)+'"/>'+
   '<path class="gd" d="M'+X(0)+' '+Y(S0)+'L'+X(D)+' '+Y(0)+'"/>'+(add&&ad?'<path class="scp" d="'+line(scope)+'"/>':'')+'<path class="up" d="'+line(rem)+'"/>'+rem.map((v,i)=>'<circle class="pt" cx="'+X(i)+'" cy="'+Y(v)+'" r="3"/>').join('')+
   '<text class="t" x="'+(P+4)+'" y="'+(P/2+10)+'">'+tr('points left','pontos restantes','puntos restantes')+'</text><text class="t" x="'+(W-P)+'" y="'+(H-P+16)+'" text-anchor="end">'+tr('day','dia','día')+' '+D+'</text>'+(ad&&add?'<text class="t" x="'+X(ad)+'" y="'+(Y(scope[ad])-8)+'" text-anchor="middle">+'+add+'</text>':'')+'</svg>';
  const end=rem[D];return{html:s+'<p class="cr-res '+(end<=0.5?'good':'bad')+'">'+(end<=0.5?tr('Sprint goal met.','Meta da sprint cumprida.','Objetivo del sprint cumplido.'):tr('About ','Cerca de ','Unos ')+n0(end)+tr(' points will not fit: talk to the Product Owner early.',' pontos não vão caber: converse cedo com o Product Owner.',' puntos no caben: habla pronto con el Product Owner.'))+'</p>'+
   RO([[tr('Planned','Planejado','Planificado'),S0+' pts'],[tr('Added mid-sprint','Adicionado no meio','Añadido a mitad'),(ad&&add?'+'+add:'0')+' pts',ad&&add?'bad':''],[tr('Done','Feito','Hecho'),n0(scope[D]-end)+' pts','hi']])}}},
 kanban:{ctl:[['wip',1,10,1]],anim:15,draw(st){const w=+st.wip,team=+st.team||3,days=+st.days||15,t=st._t!=null?st._t:days;
  const th=w2=>{const load=w2/team;const eff=1/(1+0.3*Math.max(0,load-1));return Math.min(w2,team)*eff/2};
  const TH=th(w),LT=w/TH,total=+st.total||30,done=Math.min(total,Math.floor(TH*t)),doing=Math.min(w,total-done),todo=total-done-doing;
  const col=(name,n,cls,lim)=>'<div class="kb-col '+cls+'"><small>'+name+(lim?' <em>WIP '+lim+'</em>':'')+'</small><div class="kb-cards">'+Array.from({length:Math.min(n,14)},(_,i)=>'<span class="kc"></span>').join('')+(n>14?'<i>+'+(n-14)+'</i>':'')+'</div><b>'+n+'</b></div>';
  let s='<div class="kb">'+col(tr('To do','A fazer','Por hacer'),todo,'')+col(tr('Doing','Fazendo','Haciendo'),doing,'doing',w)+col(tr('Done','Feito','Hecho'),done,'done')+'</div>';
  const P=36,H=150,X=k=>P+(k-1)/9*(W-2*P),mxL=10/th(10);const Y=v=>H-24-v/mxL*(H-40);
  let path='';for(let k=1;k<=10;k++)path+=(k>1?'L':'M')+X(k).toFixed(1)+' '+Y(k/th(k)).toFixed(1);
  s+='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-24)+'" y2="'+(H-24)+'"/><path class="up" d="'+path+'"/><circle class="me" cx="'+X(w)+'" cy="'+Y(LT)+'" r="7"/><text class="t" x="'+P+'" y="'+(H-8)+'">WIP 1</text><text class="t" x="'+(W-P)+'" y="'+(H-8)+'" text-anchor="end">WIP 10</text><text class="t" x="'+P+'" y="14">'+tr('lead time per item (days)','tempo de entrega por item (dias)','tiempo de entrega por elemento (días)')+'</text></svg>';
  return{html:'<p class="hint">'+tr('Day ','Dia ','Día ')+Math.round(t)+' / '+days+' · '+tr('team of ','time de ','equipo de ')+team+'</p>'+s+RO([[tr('Throughput','Vazão','Rendimiento'),n1(TH)+' '+tr('items/day','itens/dia','elementos/día'),w<=team?'hi':''],[tr('Lead time (WIP ÷ throughput)','Tempo de entrega (WIP ÷ vazão)','Tiempo de entrega (WIP ÷ rendimiento)'),n1(LT)+' '+tr('days','dias','días'),LT>4?'bad':'hi'],[tr('Items per person','Itens por pessoa','Elementos por persona'),n1(w/team),w>team?'bad':'']])}}},
 little:{ctl:[['wip',1,40,1],['th',1,10,1]],draw(st){const w=+st.wip,th=+st.th,lt=w/th;
  let s='<svg class="cr-svg" viewBox="0 0 '+W+' 170"><rect class="pipe" x="60" y="50" width="420" height="60" rx="30"/>';
  for(let i=0;i<Math.min(w,40);i++){const x=80+(i%20)*19.5,y=i<20?68:92;s+='<circle class="kc2" cx="'+x+'" cy="'+y+'" r="7"/>'}
  s+='<path class="arr" d="M490 80h60m-12 -10l12 10-12 10"/><text class="pl" x="520" y="60" text-anchor="middle">'+th+'/'+tr('wk','sem','sem')+'</text><text class="t" x="270" y="36" text-anchor="middle">WIP = '+w+'</text><text class="pl" x="270" y="140" text-anchor="middle">'+tr('Lead time','Tempo de entrega','Tiempo de entrega')+' = '+w+' ÷ '+th+' = '+n1(lt)+' '+tr('weeks','semanas','semanas')+'</text></svg>';
  return{html:s+RO([[tr('Lead time','Tempo de entrega','Tiempo de entrega'),n1(lt)+' '+tr('weeks','semanas','semanas'),lt>4?'bad':'hi'],[tr('Halve it: cut WIP to','Para cortar pela metade: WIP em','Para reducirlo a la mitad: WIP en'),Math.max(1,Math.round(w/2))],[tr('…or double throughput to','…ou dobre a vazão para','…o duplica el rendimiento a'),th*2+'/'+tr('wk','sem','sem')]])}}},
 bottle:{ctl:st=>st.stages.map((x,i)=>['c'+i,1,12,1,T(x.t)]),draw(st){const S=st.stages,c=S.map((x,i)=>+(st['c'+i]!=null?st['c'+i]:x.c));const th=Math.min(...c),b=c.indexOf(th);
  const X0=30,w=(W-60)/S.length;let s='<svg class="cr-svg" viewBox="0 0 '+W+' 200">';
  S.forEach((x,i)=>{const h=c[i]*12,x0=X0+i*w;s+='<rect class="stg'+(i===b?' bn':'')+'" x="'+(x0+12)+'" y="'+(150-h)+'" width="'+(w-24)+'" height="'+h+'" rx="6"/><text class="pl" x="'+(x0+w/2)+'" y="170" text-anchor="middle">'+esc(T(x.t))+'</text><text class="t" x="'+(x0+w/2)+'" y="'+(144-h)+'" text-anchor="middle">'+c[i]+'/'+tr('wk','sem','sem')+'</text>';
   if(i<b&&c[i]>th){const q=Math.min(6,c[i]-th);for(let k=0;k<q;k++)s+='<circle class="pile" cx="'+(x0+w-4)+'" cy="'+(146-k*11)+'" r="5"/>'}});
  s+='<path class="arr" d="M'+(X0)+' 186H'+(W-30)+'m-10 -6l10 6-10 6"/></svg>';
  const waste=c.slice(0,b).reduce((a,x)=>a+(x-th),0);
  return{html:s+RO([[tr('System throughput','Vazão do sistema','Rendimiento del sistema'),th+'/'+tr('wk','sem','sem'),'hi'],[tr('Bottleneck','Gargalo','Cuello de botella'),esc(T(S[b].t)),'bad'],[tr('Extra work piling up before it','Trabalho extra se acumulando antes','Trabajo extra acumulándose antes'),'+'+waste+'/'+tr('wk','sem','sem'),waste?'bad':'']])}}},
 wsjf:{ctl:[],draw(st){const it=st.items,ord=st._ord||st.ord||'fifo';const idx=it.map((_,i)=>i);
  const key={fifo:()=>0,value:i=>-it[i].v,short:i=>it[i].d,wsjf:i=>-it[i].v/it[i].d};const order=ord==='fifo'?idx:idx.slice().sort((a,b)=>key[ord](a)-key[ord](b));
  const cost=o=>{let t=0,c=0;o.forEach(i=>{t+=it[i].d;c+=it[i].v*t});return c};const all=['fifo','value','short','wsjf'],cs={};all.forEach(k=>cs[k]=cost(k==='fifo'?idx:idx.slice().sort((a,b)=>key[k](a)-key[k](b))));const best=Math.min(...all.map(k=>cs[k]));
  const tot=it.reduce((a,x)=>a+x.d,0),sc=(W-60)/tot;let x=30,s='<svg class="cr-svg" viewBox="0 0 '+W+' 120">';
  order.forEach((i,k)=>{const w=it[i].d*sc;s+='<rect class="wj c'+(i%5)+'" x="'+x+'" y="20" width="'+(w-2)+'" height="44" rx="5"/><text class="bl" x="'+(x+w/2-1)+'" y="47" text-anchor="middle">'+(k+1)+'</text>';x+=w});
  s+='<text class="t" x="30" y="84">0</text><text class="t" x="'+(W-30)+'" y="84" text-anchor="end">'+tot+' '+tr('weeks','semanas','semanas')+'</text></svg>';
  s+='<ol class="ag-ord">'+order.map(i=>'<li><i class="sw c'+(i%5)+'"></i><b>'+esc(T(it[i].t))+'</b> '+it[i].v+'/'+tr('wk','sem','sem')+' · '+it[i].d+' '+tr('wk','sem','sem')+' · '+tr('ratio','razão','razón')+' '+n1(it[i].v/it[i].d)+'</li>').join('')+'</ol>';
  const L={fifo:tr('Arrival order','Ordem de chegada','Orden de llegada'),value:tr('Highest value first','Maior valor primeiro','Mayor valor primero'),short:tr('Shortest first','Mais curto primeiro','Más corto primero'),wsjf:tr('Value ÷ duration (WSJF)','Valor ÷ duração (WSJF)','Valor ÷ duración (WSJF)')};
  return{html:'<div class="ag-btns">'+all.map(k=>'<button type="button" class="chip'+(k===ord?' on':'')+'" data-ord="'+k+'">'+L[k]+'</button>').join('')+'</div>'+s+RO(all.map(k=>[L[k],n0(cs[k]),cs[k]===best?'hi':k===ord?'':'']))+'<p class="hint">'+tr('Numbers are the total cost of delay: value lost per week × weeks waiting.','Os números são o custo total do atraso: valor perdido por semana × semanas esperando.','Los números son el coste total del retraso: valor perdido por semana × semanas de espera.')+'</p>'}},
  bind(root,api){root.querySelectorAll('[data-ord]').forEach(b=>b.onclick=()=>{api.st._ord=b.dataset.ord;api.draw()})}},
 poker:{ctl:[],draw(st){const F=[1,2,3,5,8,13,21],mine=st._mine,round=st._r||1;const votes=(round===2?st.v2:st.votes).slice();if(mine!=null)votes.push(mine);
  const names=st.names||['Ana','Bruno','Carla','Davi'];const lo=Math.min(...votes),hi=Math.max(...votes),srt=votes.slice().sort((a,b)=>a-b),med=srt[Math.floor(srt.length/2)];const agree=hi<=lo*2||hi-lo<=2;
  let h='<div class="pk">'+names.map((n,i)=>'<div class="pc'+(mine!=null?' up':'')+'"><b>'+(mine!=null?(round===2?st.v2:st.votes)[i]:'?')+'</b><small>'+esc(n)+'</small></div>').join('')+'<div class="pc me'+(mine!=null?' up':'')+'"><b>'+(mine!=null?mine:'?')+'</b><small>'+tr('you','você','tú')+'</small></div></div>';
  h+='<div class="ag-btns">'+F.map(f=>'<button type="button" class="chip'+(mine===f?' on':'')+'" data-v="'+f+'">'+f+'</button>').join('')+'</div>';
  if(mine!=null){h+='<p class="cr-res '+(agree?'good':'bad')+'">'+(agree?tr('Close enough: take ','Próximo o bastante: fiquem com ','Bastante cerca: quedaos con ')+med+tr(' points.',' pontos.',' puntos.'):tr('Spread from ','Variação de ','Dispersión de ')+lo+tr(' to ',' a ',' a ')+hi+tr(': the lowest and highest explain their reasons, then vote again.',': quem votou menos e quem votou mais explicam seus motivos, e todos votam de novo.',': quien votó menos y quien votó más explican sus razones, y se vuelve a votar.'))+'</p>';
   if(!agree&&round===1&&st.why)h+='<div class="cr-chat"><div class="msg them">'+md(T(st.why))+'</div></div><button type="button" class="btn small" data-re>'+tr('Vote again','Votar de novo','Votar otra vez')+'</button>'}
  else h+='<p class="hint">'+md(T(st.story))+'</p>';
  return{html:h+(mine!=null?RO([[tr('Median','Mediana','Mediana'),med],[tr('Round','Rodada','Ronda'),round]]):'')}},
  bind(root,api){root.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{api.st._mine=+b.dataset.v;api.draw()});const r=root.querySelector('[data-re]');if(r)r.onclick=()=>{api.st._r=2;api.st._mine=null;api.draw()}}},
 velocity:{ctl:[['backlog',20,240,10]],draw(st){const v=st.v,bl=+st.backlog;const last=v.slice(-3),avg=last.reduce((a,b)=>a+b,0)/last.length,lo=Math.min(...last),hi=Math.max(...last);
  const P=40,H=200,bw=(W-2*P)/v.length,mx=Math.max(...v)*1.15,Y=x=>H-P-x/mx*(H-2*P);let s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'"/>';
  v.forEach((x,i)=>{s+='<rect class="vb'+(i>=v.length-3?' rec':'')+'" x="'+(P+i*bw+6)+'" y="'+Y(x)+'" width="'+(bw-12)+'" height="'+(H-P-Y(x))+'" rx="4"/><text class="t" x="'+(P+i*bw+bw/2)+'" y="'+(Y(x)-6)+'" text-anchor="middle">'+x+'</text><text class="t" x="'+(P+i*bw+bw/2)+'" y="'+(H-P+16)+'" text-anchor="middle">S'+(i+1)+'</text>'});
  s+='<line class="gd" x1="'+P+'" x2="'+(W-P)+'" y1="'+Y(avg)+'" y2="'+Y(avg)+'"/><text class="pl" x="'+(W-P)+'" y="'+(Y(avg)-6)+'" text-anchor="end">'+tr('average of last 3','média das 3 últimas','media de las 3 últimas')+' '+n1(avg)+'</text></svg>';
  return{html:s+RO([[tr('Backlog','Backlog','Backlog'),bl+' pts'],[tr('Forecast','Previsão','Previsión'),Math.ceil(bl/hi)+'–'+Math.ceil(bl/lo)+' sprints','hi'],[tr('Single number (average)','Número único (média)','Número único (media)'),n1(bl/avg)+' sprints']])}}},
 montecarlo:{ctl:[['items',10,150,5]],draw(st){const h=st.hist,n=+st.items,runs=+st.runs||1000,r=rng(st.seed||11),res=[];
  for(let k=0;k<runs;k++){let d=0,w=0;while(d<n&&w<500){d+=h[Math.floor(r()*h.length)];w++}res.push(w)}
  const p50=pctl(res,0.5),p85=pctl(res,0.85),p95=pctl(res,0.95),lo=Math.min(...res),hi=Math.max(...res);const bins={};res.forEach(x=>bins[x]=(bins[x]||0)+1);const mx=Math.max(...Object.values(bins));
  const P=40,H=210,X=x=>P+(x-lo+0.5)/(hi-lo+1)*(W-2*P),bw=(W-2*P)/(hi-lo+1);let s='<svg class="cr-svg" viewBox="0 0 '+W+' '+H+'"><line class="ax" x1="'+P+'" x2="'+(W-P)+'" y1="'+(H-P)+'" y2="'+(H-P)+'"/>';
  for(let x=lo;x<=hi;x++){const c=bins[x]||0,hh=c/mx*(H-2*P-10);s+='<rect class="hb'+(x<=p85?' in':'')+'" x="'+(X(x)-bw/2+1)+'" y="'+(H-P-hh)+'" width="'+Math.max(1,bw-2)+'" height="'+hh+'"/>';if((x-lo)%Math.max(1,Math.ceil((hi-lo+1)/12))===0)s+='<text class="t" x="'+X(x)+'" y="'+(H-P+16)+'" text-anchor="middle">'+x+'</text>'}
  [[p50,'50%'],[p85,'85%'],[p95,'95%']].forEach(([x,l])=>s+='<line class="m85" x1="'+X(x)+'" x2="'+X(x)+'" y1="'+(P/2)+'" y2="'+(H-P)+'"/><text class="t" x="'+X(x)+'" y="'+(P/2-4)+'" text-anchor="middle">'+l+'</text>');
  s+='<text class="t" x="'+(W-P)+'" y="'+(H-6)+'" text-anchor="end">'+tr('weeks to finish','semanas para terminar','semanas para terminar')+'</text></svg>';
  return{html:'<p class="hint">'+tr('Past weekly throughput: ','Vazão semanal passada: ','Rendimiento semanal pasado: ')+h.join(', ')+' · '+n0(runs)+tr(' simulated futures',' futuros simulados',' futuros simulados')+'</p>'+s+RO([[tr('50% chance by','50% de chance em','50% de probabilidad en'),p50+' '+tr('weeks','semanas','semanas')],[tr('85% chance by','85% de chance em','85% de probabilidad en'),p85+' '+tr('weeks','semanas','semanas'),'hi'],[tr('95% chance by','95% de chance em','95% de probabilidad en'),p95+' '+tr('weeks','semanas','semanas')]])}}},
 dialog:{ctl:[],draw(st){const tree=st.tree,path=st._path||[];let node=st.start,html='',score=0,maxs=0;
  for(const ch of path){const nd=tree[node];const o=nd.o[ch];html+='<div class="msg them">'+md(T(nd.t))+'</div><div class="msg me">'+md(T(o[0]))+'</div><div class="fb '+(o[2]>0?'good':o[2]<0?'bad':'')+'">'+md(T(o[3]))+'</div>';score+=o[2];maxs+=Math.max(...nd.o.map(x=>x[2]));node=o[1]}
  const nd=tree[node];html+='<div class="msg them">'+md(T(nd.t))+'</div>';
  if(nd.o&&nd.o.length)html+='<div class="opts">'+nd.o.map((o,i)=>'<button type="button" class="opt" data-c="'+i+'">'+md(T(o[0]))+'</button>').join('')+'</div>';
  else html+='<div class="end">'+RO([[tr('Score','Pontuação','Puntuación'),score+' / '+maxs,score===maxs?'hi':score<0?'bad':'']])+'<button type="button" class="btn small ghost" data-restart>'+tr('Restart','Recomeçar','Reiniciar')+'</button></div>';
  return{html:'<div class="cr-chat">'+html+'</div>'}},
  bind(root,api){root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{api.st._path=(api.st._path||[]).concat(+b.dataset.c);api.draw(true)});const r=root.querySelector('[data-restart]');if(r)r.onclick=()=>{api.st._path=[];api.draw()}}}
};
function bindChecks(root,api){root.querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{const i=+c.dataset.p;const on=(api.st._on||api.st.on||[]).slice();const j=on.indexOf(i);if(c.checked&&j<0)on.push(i);if(!c.checked&&j>=0)on.splice(j,1);api.st._on=on;api.draw()})}
function computeStates(l){return l.steps.map(()=>({}))}
const LBL={scope:['scope','escopo','alcance'],people:['people','pessoas','personas'],deadline:['deadline (wk)','prazo (sem)','plazo (sem)'],change:['% requirements that change','% de requisitos que mudam','% de requisitos que cambian'],extra:['delay (days)','atraso (dias)','retraso (días)'],o:['optimistic','otimista','optimista'],ml:['most likely','mais provável','más probable'],p:['pessimistic','pessimista','pesimista'],weeks:['sprint weeks','semanas da sprint','semanas del sprint'],cap:['points/day','pontos/dia','puntos/día'],addDay:['scope added on day','escopo adicionado no dia','alcance añadido el día'],add:['points added','pontos adicionados','puntos añadidos'],wip:['WIP limit','limite de WIP','límite de WIP'],th:['throughput/wk','vazão/sem','rendimiento/sem'],backlog:['backlog points','pontos no backlog','puntos en el backlog'],items:['items left','itens restantes','elementos restantes']};
function Scene(el){
 el.innerHTML='<div class="cr"><div class="cr-ctl"></div><div class="cr-main" aria-live="polite"></div></div>';
 const ctl=el.querySelector('.cr-ctl'),main=el.querySelector('.cr-main');
 const api={l:null,k:0,st:null,timer:null,_pl:false,paused:false,root:main};
 function controls(){const Md=M[api.st.m];if(!Md){ctl.innerHTML='';return}const cs=typeof Md.ctl==='function'?Md.ctl(api.st):Md.ctl;
  cs.forEach(c=>{if(api.st[c[0]]==null)api.st[c[0]]=c[1]});
  ctl.innerHTML=cs.map(c=>'<label><span>'+esc(c[4]||T(LBL[c[0]])||c[0])+'</span><input type="range" data-k="'+c[0]+'" min="'+c[1]+'" max="'+c[2]+'" step="'+c[3]+'" value="'+api.st[c[0]]+'"><b>'+n0(+api.st[c[0]])+'</b></label>').join('');
  ctl.querySelectorAll('[data-k]').forEach(i=>{['keydown','keyup','keypress'].forEach(t=>i.addEventListener(t,e=>e.stopPropagation()));i.oninput=()=>{stop();api.st._t=null;api.st[i.dataset.k]=+i.value;i.parentNode.querySelector('b').textContent=n0(+i.value);draw()}})}
 function draw(){const Md=M[api.st.m];if(!Md){main.innerHTML='';return}main.innerHTML=Md.draw(api.st).html;if(Md.bind)Md.bind(main,api)}
 api.draw=draw;
 const stop=()=>{clearTimeout(api.timer);api._pl=false};
 function load(v,anim){stop();api.st=JSON.parse(JSON.stringify(v));
  const Md=M[api.st.m];if(Md&&typeof Md.ctl==='function')Md.ctl(api.st).forEach((c,i)=>{if(api.st[c[0]]==null)api.st[c[0]]=api.st.stages[i].c});
  controls();const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(Md&&Md.anim&&anim&&!red){api._pl=true;api.st._t=0;draw();const go=()=>{if(!api._pl)return;if(api.paused){api.resume=go;return}api.st._t=Math.min(Md.anim,(api.st._t||0)+1);draw();if(api.st._t>=Md.anim){api._pl=false;return}api.timer=setTimeout(go,420)};api.timer=setTimeout(go,500);return}
  draw();const auto=api.st.auto;if(!auto||!auto.length)return;if(!anim||red){if(api.st.m==='dialog')api.st._path=auto.slice();else api.st._on=auto.slice();draw();return}api._pl=true;let i=0;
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
function legendHTML(){return '<span>'+esc(tr('Everything here responds: move sliders, click bars and cards, tick options and choose answers.','Tudo aqui responde: mexa nos controles, clique em barras e cartões, marque opções e escolha respostas.','Todo aquí responde: mueve controles, haz clic en barras y tarjetas, marca opciones y elige respuestas.'))+'</span>'}
function lab(box,C){const D=C.data||{},ex=D.examples||[];
 box.innerHTML='<div class="cr-lab"><div class="web-chips"><span class="sx-lbl">'+esc(C.t('lab_try'))+'</span>'+ex.map((m,i)=>'<button type="button" class="chip" data-i="'+i+'">'+esc(C.L(m.label))+'</button>').join('')+
  '</div><div class="card sx-stage-card"><div class="sx-stage"><div class="sx-svg en-stage cr-labstage"></div></div></div><p class="muted sx-small">'+esc(C.t('lab_note'))+'</p></div>';
 const scn=Scene(box.querySelector('.en-stage'));const go=i=>{box.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));scn.lab(ex[i].v)};
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));if(ex.length)go(0);return scn}
return {setLang(i){LI=i},setTheme(){},Scene,computeStates,conv(){},legendHTML,lab};
})();
