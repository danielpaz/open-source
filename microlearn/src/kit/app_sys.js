

(function(){
'use strict';
const D=window.SD, X=window.SX, TX=window.SYS;
const LANGS=[["en","English"],["pt","Português"],["es","Español"]];
const PORTAL="microlearn.website.html";
const APP={key:"sysmicro",name:"Sys.Micro"};
const $=(s,r=document)=>r.querySelector(s);
const esc=X.esc, md=X.md, ic=X.ic;
const store={get(k,d){try{const v=localStorage.getItem(APP.key+"."+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(APP.key+"."+k,JSON.stringify(v))}catch(e){}}};
let lang=store.get("lang","en");if(!TX.ui[lang])lang="en";
const LIX=()=>Math.max(0,["en","pt","es"].indexOf(lang));
const t=(k,v={})=>String(TX.ui[lang][k]??TX.ui.en[k]??k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??"");
const L=o=>X.T(o);
let progress=store.get("progress",{xp:0,done:{}});
const save=()=>store.set("progress",progress);

/* ---------- data ---------- */
const TRACKS=D.mods.map((m,i)=>({id:"p"+(i+1),i,name:m.title,desc:TX.modDesc[i],level:TX.modLevel[i],icon:TX.modIcon[i]}));
const LESSONS=[];D.mods.forEach((m,i)=>m.lessons.forEach(l=>{l.track="p"+(i+1);X.conv(l);LESSONS.push(l)}));
const LIDX=id=>LESSONS.findIndex(l=>l.id===id);
const isDone=id=>{const p=progress.done[id];return!!(p&&p.m&&p.q)};
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),2200)}
function award(id,part,n){const p=progress.done[id]||(progress.done[id]={});if(p[part])return false;p[part]=1;progress.xp+=n;save();$("#xpVal").textContent=progress.xp;toast(t("lesson_xp",{n}));return true}

const ICONS={home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
 tracks:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h10M4 12h16M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="15" cy="18" r="2"/></svg>',
 lab:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="3" width="16" height="6" rx="1.5"/><rect x="4" y="11" width="16" height="6" rx="1.5"/><path d="M7.5 6h.01M7.5 14h.01M8 21h8M12 17v4"/></svg>',
 glossary:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
 about:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'};

/* ---------- router ---------- */
const VIEWS=["home","tracks","lesson","lab","glossary","about"];
let SCN=null;
function route(){
 let h=MicroRoute.hash().replace(/^#\/?/,"");if(!h)h="home";
 let [v,arg]=h.split("/");if(v==="lesson"&&LIDX(arg)<0)v="tracks";
 if(!VIEWS.includes(v))return; // other routes (#/nano) belong to the shared modules
 for(const x of VIEWS)$("#v-"+x).classList.toggle("on",x===v);
 document.querySelectorAll("nav.menu a").forEach(a=>a.setAttribute("aria-current",a.dataset.v===(v==="lesson"?"tracks":v)?"page":"false"));
 VIEWS.forEach(x=>{if(x!==v)$("#v-"+x).innerHTML=""});
 ({home:renderHome,tracks:renderTracks,lesson:()=>renderLesson(arg),lab:renderLab,glossary:renderGlossary,about:renderAbout})[v]();
 document.title=v==="home"?"Sys.Micro · System design in step-by-step animated lessons":(v==="lesson"?L(LESSONS[LIDX(arg)].title):t(v))+" · "+APP.name;
 if(route.prev!==h)window.scrollTo(0,0);route.prev=h;
}
function renderShell(){
 document.documentElement.lang=lang==="pt"?"pt-BR":lang;X.setLang(LIX());
 $("#menu").innerHTML=["home","tracks","lab","glossary","about"].map(v=>`<a href="#/${v}" data-v="${v}">${ICONS[v]}<span>${t(v)}</span></a>`).join("");
 $("#langCode").textContent=lang.toUpperCase();
 $("#langMenu").innerHTML=LANGS.map(([k,n])=>`<button type="button" role="menuitemradio" aria-checked="${k===lang}" data-l="${k}">${n}<span>${k.toUpperCase()}</span></button>`).join("");
 $("#xpVal").textContent=progress.xp;$("#xpLbl").textContent=t("xp");
 $("#foot").innerHTML=`<span>${APP.name} · ${t("foot")} <a href="${PORTAL}">Microlearn</a></span><span class="links"><a href="#/glossary">${t("glossary")}</a><a href="#/about">${t("about")}</a><a href="${PORTAL}">www.microlearn.website</a></span>`;
}
function isDark(){return document.documentElement.getAttribute("data-theme")==="dark"}
function applyTheme(th){document.documentElement.setAttribute("data-theme",th);X.setTheme(th);$("#themeBtn").innerHTML=th==="dark"?ICONS.sun:ICONS.moon;$("#themeBtn").setAttribute("aria-label",th==="dark"?"Light theme":"Dark theme");if(SCN)SCN.redraw();}

/* ---------- shared scene panel ---------- */
const LEG=["req","res","hs","err","wr","rd","push","hb","ev","heavy"];
const LEGT={req:["request","requisição","petición"],res:["response","resposta","respuesta"],hs:["handshake","handshake","handshake"],err:["failed","com falha","fallida"],wr:["write","escrita","escritura"],rd:["read","leitura","lectura"],push:["push","push","push"],hb:["heartbeat","heartbeat","heartbeat"],ev:["event","evento","evento"],heavy:["heavy request","requisição pesada","petición pesada"]};
function legendHTML(keys){return (keys||["req","res"]).map(k=>{const f=X.FK[k]||X.FK.req;return `<span><i style="background:${f.c==="transparent"?"var(--surface)":f.c};${f.ring?"border-color:"+f.ring:""}${f.sq?";border-radius:2px":""}"></i>${esc(L(LEGT[k]))}</span>`}).join("")}
function metsHTML(l,s,prev){return (l.mets||[]).map(m=>{let v=s.m[m[0]];let cls="";if(v==null)v="—";v=L(v);if(v[0]==="!"){cls="bad";v=v.slice(1)}else if(v[0]==="+"){cls="good";v=v.slice(1)}
 const ch=prev&&L(prev.m[m[0]])!==L(s.m[m[0]])?" flash":"";return `<div class="met ${cls}${ch}"><small>${ic(m[2]||"chart")}${esc(L(m[1]))}</small><b>${esc(v)}</b></div>`}).join("")}

/* ---------- home ---------- */
let heroTimer=0;
function renderHome(){
 const next=LESSONS.find(l=>!isDone(l.id)),started=Object.keys(progress.done).length>0;
 const tiles=TRACKS.map((tr,i)=>{const ls=LESSONS.filter(l=>l.track===tr.id),d=ls.filter(l=>isDone(l.id)).length;
  return `<a class="ltile${d===ls.length?" done":""}" href="#/lesson/${(ls.find(l=>!isDone(l.id))||ls[0]).id}"><span class="num">${i+1}</span><div><b>${esc(L(tr.name))}</b><span>${t(tr.level)} · ${d}/${ls.length}</span></div></a>`}).join("");
 $("#v-home").innerHTML=`<div class="wrap">
  <div class="hero"><div>
   <div class="eyebrow">${t("hero_eye")}</div><h1>${t("hero_h")}</h1><p class="lead">${t("hero_p")}</p>
   <div class="row"><a class="btn primary" href="#/lesson/${(started&&next?next:LESSONS[0]).id}">${started&&next?t("cont",{n:LIDX(next.id)+1}):t("start")} →</a><a class="btn ghost" href="#/lab">${t("openlab")}</a></div>
   <div class="stats"><div><b>${LESSONS.length}</b><span>${t("st_lessons")}</span></div><div><b>${TRACKS.length}</b><span>${t("st_tracks")}</span></div><div><b>3</b><span>${t("st_langs")}</span></div></div>
  </div><div class="card showcase sx"><div class="hero-cap"><b id="hvT"></b><a class="btn small primary" id="hvGo" href="#/lesson/load-balancing">${t("hero_try")} →</a></div><div class="sx-stage hero-stage"><svg class="sx-svg" id="hvSvg" preserveAspectRatio="xMidYMid meet"></svg></div><div class="sx-cap" id="hvCap"></div></div></div>
  <section class="sec"><div class="sec-head"><div><h2>${t("tracks_h")}</h2><p>${t("tracks_p")}</p></div><a class="btn small ghost" href="#/tracks">${t("tracks")} →</a></div><div class="lessons">${tiles}</div></section>
  <section class="sec"><div class="sec-head"><div><h2>${t("how_h")}</h2></div></div><div class="steps3">${[1,2,3].map(i=>`<div class="card"><div class="n">0${i}</div><h3>${t("s"+i+"t")}</h3><p>${t("s"+i+"p")}</p></div>`).join("")}</div></section></div>`;
 const l=LESSONS[LIDX("load-balancing")],st=X.computeStates(l);SCN=X.Scene($("#hvSvg"));SCN.load(l,st);
 let i=1;const show=()=>{if(!$("#hvSvg"))return;SCN.show(i,true);$("#hvT").textContent=t("hero_cap")+" · "+L(l.title);$("#hvCap").innerHTML=`<b>${i+1}/${l.steps.length}</b> ${md(L(l.steps[i].h))}`;i=i%(l.steps.length-1)+1;};
 clearInterval(heroTimer);show();heroTimer=setInterval(()=>{if(!$("#hvSvg")){clearInterval(heroTimer);return}show()},4200);
}

/* ---------- tracks ---------- */
function renderTracks(){
 $("#v-tracks").innerHTML=`<div class="wrap"><div class="eyebrow">${t("tracks")}</div><h1 class="page-h">${t("tracks_h")}</h1><p class="muted page-p">${t("tracks_p")}</p>${TRACKS.map(tr=>{
  const ls=LESSONS.filter(l=>l.track===tr.id),d=ls.filter(l=>isDone(l.id)).length;
  return `<div class="card track"><div class="track-head"><div class="track-ico" style="color:var(--accent)">${ic(tr.icon,'width="30" height="30"')}</div><div><span class="pill lv ${tr.level}">${t(tr.level)}</span><h2>${String(tr.i+1).padStart(2,"0")}. ${esc(L(tr.name))}</h2><p>${esc(L(tr.desc))}</p></div><span class="count">${d}/${ls.length}</span></div>
   <div class="bar"><i style="width:${d/ls.length*100}%"></i></div>
   <div class="lessons">${ls.map(l=>`<a class="ltile${isDone(l.id)?" done":""}" href="#/lesson/${l.id}"><span class="num">${isDone(l.id)?"✓":LIDX(l.id)+1}</span><div><b>${esc(L(l.title))}</b><span>${l.min} ${t("min")} · ${l.steps.length} ${t("steps")}</span></div></a>`).join("")}</div></div>`}).join("")}</div>`;
}

/* ---------- lesson ---------- */
let LS=null; // {l,states,i}
function renderLesson(id){
 const i=LIDX(id),l=LESSONS[i],tr=TRACKS.find(x=>x.id===l.track);
 const lv=["beginner","intermediate","advanced"][l.lvl-1]||tr.level;
 $("#v-lesson").innerHTML=`<div class="wrap">
  <div class="crumbs"><a href="#/tracks">← ${t("back")}</a><span class="pill lv ${lv}">${t(lv)}</span><span class="pill">${esc(L(tr.name))}</span><span class="pill">${t("lesson")} ${i+1} ${t("of")} ${LESSONS.length}</span><span class="pill">${l.min} ${t("min")}</span></div>
  <h1 class="page-h">${esc(L(l.title))}</h1><p class="muted page-p">${esc(L(l.sub))}</p>
  <div class="sx sx-lesson">
   <div class="card sx-stage-card"><div class="sx-mets" id="sxMets"></div><div class="sx-stage"><svg class="sx-svg" id="sxSvg" preserveAspectRatio="xMidYMid meet"></svg></div>
    <div class="sx-foot"><div class="sx-legend">${legendHTML(l.legend)}</div><div class="sx-ctl"><button class="btn small ghost" type="button" id="sxRe">${ic("refresh")}<span>${t("replay")}</span></button><button class="btn small ghost" type="button" id="sxPa"></button></div></div></div>
   <div class="card sx-step"><div class="sx-steph"><span id="sxNo"></span><span class="sx-tag" id="sxTag"></span></div><div class="sx-body" id="sxBody"></div>
    <div class="sx-nav"><button class="btn ghost" type="button" id="sxPrev">← ${t("prev")}</button><button class="btn primary" type="button" id="sxNext"></button></div><div class="sx-keys"><kbd>←</kbd><kbd>→</kbd> ${t("keys")}</div></div>
  </div>
  <div class="card sx-track"><div class="sx-dots" id="sxDots"></div></div>
  <div class="sx-bottom"><div class="card sx-learn" id="sxLearn"></div><div><div class="card quiz" id="quiz"></div><div id="doneBox"></div></div></div></div>`;
 LS={l,states:X.computeStates(l),i:0};
 SCN=X.Scene($("#sxSvg"));SCN.load(l,LS.states);
 $("#sxPrev").onclick=()=>step(LS.i-1);$("#sxNext").onclick=()=>{if(LS.i<l.steps.length-1)step(LS.i+1);else{const n=LESSONS[i+1];if(n)MicroRoute.go("#/lesson/"+n.id);}};
 $("#sxRe").onclick=()=>{SCN.replay();};$("#sxPa").onclick=()=>{SCN.pause(SCN.playing);pauseBtn()};
 $("#sxDots").onclick=e=>{const d=e.target.closest("[data-s]");if(d)step(+d.dataset.s)};
 pauseBtn();step(0);renderQuiz(l);renderDone(l);
}
function pauseBtn(){const b=$("#sxPa");if(b)b.innerHTML=ic(SCN.playing?"pause":"play")+"<span>"+t(SCN.playing?"pause":"play")+"</span>"}
function step(k){
 const l=LS.l,n=l.steps.length;k=Math.max(0,Math.min(n-1,k));const prev=LS.i!==k?LS.states[LS.i]:null;LS.i=k;
 const s=LS.states[k],st=l.steps[k];SCN.show(k,true);
 $("#sxMets").innerHTML=metsHTML(l,s,prev);
 $("#sxNo").textContent=t("step").toUpperCase()+" "+(k+1)+" / "+n;
 const tg=$("#sxTag");tg.className="sx-tag "+(st.k||"concept");tg.textContent=TX.ui[lang].kinds[st.k||"concept"];
 let h="<h2>"+md(L(st.h))+"</h2>";(st.p||[]).forEach(p=>h+="<p>"+md(L(p))+"</p>");
 if(st.n){const kk=st.n.k||"key";h+=`<div class="sx-note ${kk}"><div class="ni">${ic(kk==="rule"?"idea":kk==="warn"?"alert":"key")}</div><div><small>${esc(TX.ui[lang].notes[kk])}</small>${md(L(st.n.t))}</div></div>`}
 if(st.c&&st.c.length)h+=`<div class="sx-chg"><h5>${t("changed")}</h5>${st.c.map(c=>"<div>"+md(L(c))+"</div>").join("")}</div>`;
 const b=$("#sxBody");b.innerHTML=h;b.scrollTop=0;
 $("#sxPrev").disabled=k===0;
 const ni=LESSONS[LIDX(l.id)+1];
 $("#sxNext").innerHTML=k<n-1?`${t("next")}: ${esc(L(l.steps[k+1].sh))} →`:(ni?`${t("next_lesson")} →`:`${t("tracks")} →`);
 $("#sxNext").disabled=k===n-1&&!ni;
 $("#sxDots").innerHTML=l.steps.map((s,i)=>`<button type="button" class="sx-dot ${i<k?"past":i===k?"cur":""}" data-s="${i}"><i>${i+1}</i><span>${esc(L(s.sh))}</span></button>`).join("");
 $("#sxLearn").innerHTML=`<div class="eyebrow">${t("learn")}</div>`+(l.learn||[]).map(it=>`<div class="sx-li ${k>=it[1]?"ok":""}"><i></i><span>${md(L(it[0]))}</span></div>`).join("");
 if(k===n-1){if(award(l.id,"m",10))renderDone(l);renderQuiz(l);}
}
function renderDone(l){const i=LIDX(l.id),next=LESSONS[i+1];$("#doneBox").innerHTML=isDone(l.id)?`<div class="done-banner">✓ ${t("done")}${next?`<a class="btn small primary" href="#/lesson/${next.id}">${t("next_lesson")} →</a>`:`<a class="btn small primary" href="#/tracks">${t("tracks")} →</a>`}</div>`:""}
function renderQuiz(l){
 const q=(l.qz||[])[0],box=$("#quiz");if(!q){box.hidden=true;return}
 const reached=progress.done[l.id]?.m,answered=progress.done[l.id]?.q;
 box.innerHTML=`<div class="eyebrow">${t("quiz")}</div><h3>${md(L(q.q))}</h3>`+(reached?`<div class="opts">${q.o.map((o,k)=>`<button type="button" class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${md(L(o))}</span></button>`).join("")}</div><div class="fb" id="qfb" aria-live="polite"></div>`:`<p class="muted">${t("quiz_lock")}</p>`);
 if(!reached)return;
 const show=k=>{box.querySelectorAll(".opt").forEach(b=>{b.disabled=true;if(+b.dataset.k===q.a)b.classList.add("right");else if(+b.dataset.k===k)b.classList.add("wrong")});$("#qfb").innerHTML=`<b class="${k===q.a?"ok":"bad"}">${k===q.a?t("right"):t("wrong")}</b> ${md(L(q.w))}`};
 box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;show(k);if(k===q.a){award(l.id,"q",5);renderDone(l)}else setTimeout(()=>renderQuiz(l),2600)});
 if(answered)show(q.a);
}

/* ---------- lab ---------- */
const LT={rps:["Requests per second","Requisições por segundo","Peticiones por segundo"],srv:["App servers","Servidores de aplicação","Servidores de aplicación"],lb:["Load balancer","Balanceador de carga","Balanceador de carga"],cache:["Cache in front of the database","Cache na frente do banco","Caché delante de la base"],hit:["Cache hit rate","Taxa de acerto do cache","Tasa de aciertos de caché"],cdn:["CDN for static files","CDN para arquivos estáticos","CDN para archivos estáticos"],rep:["Read replicas","Réplicas de leitura","Réplicas de lectura"],shard:["Database shards","Shards do banco","Shards de la base"],q:["Queue for writes","Fila para escritas","Cola para escrituras"],
 note:["Model: each app server handles ~800 req/s, a database ~1,500 reads/s and ~600 writes/s per shard; 90% of traffic is reads. Rough numbers, real intuition.","Modelo: cada servidor aguenta ~800 req/s; o banco, ~1.500 leituras/s e ~600 escritas/s por shard; 90% do tráfego é leitura. Números aproximados, intuição real.","Modelo: cada servidor aguanta ~800 pet/s; la base, ~1.500 lecturas/s y ~600 escrituras/s por shard; el 90% del tráfico es lectura. Números aproximados, intuición real."],
 rpsM:["req/s","req/s","pet/s"],err:["errors","erros","errores"],cost:["cost / month","custo / mês","coste / mes"],users:["users","usuários","usuarios"],
 none:["Healthy: every component is below 70% load. You have headroom.","Saudável: todo componente abaixo de 70% de carga. Há folga.","Sano: todos los componentes por debajo del 70% de carga. Hay margen."],
 single:["One server takes everything. Add a load balancer and more servers.","Um servidor só recebe tudo. Coloque um balanceador e mais servidores.","Un solo servidor lo recibe todo. Añade un balanceador y más servidores."],
 app:["App servers are the bottleneck. Add servers (they are stateless, so it is cheap).","Os servidores de aplicação são o gargalo. Adicione servidores (sem estado, é barato).","Los servidores de aplicación son el cuello de botella. Añade servidores (sin estado, es barato)."],
 dbr:["Database reads are the bottleneck. Add a cache, raise the hit rate or add read replicas.","As leituras do banco são o gargalo. Use cache, aumente o acerto ou adicione réplicas.","Las lecturas de la base son el cuello de botella. Usa caché, sube el acierto o añade réplicas."],
 dbw:["Database writes are the bottleneck. Replicas will not help: shard, or buffer writes in a queue.","As escritas do banco são o gargalo. Réplicas não ajudam: faça sharding ou use uma fila.","Las escrituras de la base son el cuello de botella. Las réplicas no ayudan: haz sharding o usa una cola."]};
let lab=store.get("lab",{rps:1000,srv:2,lb:true,cache:false,hit:80,cdn:false,rep:0,q:false,shard:1});
function renderLab(){
 const rng=(k,min,max,stp,fmt)=>`<label class="sx-lbl">${esc(L(LT[k]))}<span id="v_${k}">${fmt(lab[k])}</span></label><input class="sx-range" type="range" min="${min}" max="${max}" step="${stp}" value="${lab[k]}" data-k="${k}">`;
 const tg=k=>`<label class="sx-tg"><input type="checkbox" data-k="${k}" ${lab[k]?"checked":""}>${esc(L(LT[k]))}</label>`;
 const num=v=>Number(v).toLocaleString(lang);
 $("#v-lab").innerHTML=`<div class="wrap"><div class="eyebrow">${t("lab")}</div><h1 class="page-h">${t("lab_h")}</h1><p class="muted page-p">${t("lab_p")}</p>
  <div class="sx sx-labgrid"><div class="card sx-labc">${rng("rps",100,50000,100,num)}${rng("srv",1,12,1,v=>v)}${tg("lb")}${tg("cache")}${rng("hit",0,99,1,v=>v+"%")}${tg("cdn")}${rng("rep",0,4,1,v=>v)}${rng("shard",1,8,1,v=>v)}${tg("q")}<p class="muted sx-small">${esc(L(LT.note))}</p></div>
  <div class="card sx-stage-card"><div class="sx-mets" id="lMets"></div><div class="sx-stage"><svg class="sx-svg" id="lSvg" preserveAspectRatio="xMidYMid meet"></svg></div><div class="sx-verdict" id="lVer"></div></div></div></div>`;
 document.querySelectorAll("#v-lab input").forEach(i=>i.oninput=()=>{lab[i.dataset.k]=i.type==="checkbox"?i.checked:+i.value;const v=$("#v_"+i.dataset.k);if(v)v.textContent=i.dataset.k==="hit"?i.value+"%":i.dataset.k==="rps"?num(i.value):i.value;store.set("lab",lab);runLab()});
 SCN=X.Scene($("#lSvg"));runLab.key="";runLab();
}
function runLab(){const r=lab,srvCap=800,srv=r.lb?r.srv:1;
 const dyn=r.rps*(1-(r.cdn?0.6:0)),reads=dyn*0.9,writes=dyn*0.1,cacheRead=r.cache?reads*r.hit/100:0,dbReads=reads-cacheRead;
 const dbCapR=1500*(1+r.rep)*r.shard,dbCapW=600*r.shard*(r.q?3:1);
 const appLoad=dyn/(srv*srvCap),dbLoadR=dbReads/dbCapR,dbLoadW=writes/dbCapW,dbLoad=Math.max(dbLoadR,dbLoadW),worst=Math.max(appLoad,dbLoad);
 const q=x=>x<0.7?1:x<1?1+(x-0.7)*6:4+(x-1)*20;
 const lat=Math.round(20+(r.cdn?0:15)+15*q(appLoad)+(r.cache?(1-r.hit/100)*30*q(dbLoad)+2:30*q(dbLoad)));
 const err=worst>1?Math.min(95,Math.round((1-1/worst)*100)):0;
 const cost=Math.round(srv*70+(r.lb?20:0)+(r.cache?60:0)+(r.cdn?40+r.rps*0.002:0)+150*r.shard*(1+r.rep)+(r.q?35:0));
 const bott=worst<0.7?"none":appLoad>=dbLoad?(r.lb?"app":"single"):dbLoadW>dbLoadR?"dbw":"dbr";
 $("#lMets").innerHTML=[[L(LT.rpsM),r.rps.toLocaleString(lang),0,"bolt"],["p95",lat+" ms",lat>300?1:lat<80?2:0,"clock"],[L(LT.err),err+"%",err>0?1:2,"alert"],["CPU app",Math.min(100,Math.round(appLoad*100))+"%",appLoad>1?1:0,"cpu"],["DB",Math.min(100,Math.round(dbLoad*100))+"%",dbLoad>1?1:0,"db"],[L(LT.cost),"$"+cost.toLocaleString(lang),0,"dollar"]].map(m=>`<div class="met ${m[2]===1?"bad":m[2]===2?"good":""}"><small>${ic(m[3])}${esc(m[0])}</small><b>${m[1]}</b></div>`).join("");
 const vd=$("#lVer");vd.className="sx-verdict "+(bott==="none"?"good":worst>1?"bad":"");vd.innerHTML="<b>"+esc(L(LT[bott]))+"</b>";
 const nodes={u:{t:"crowd",p:[-5,0],l:LT.users,n:4}},show=["u"],e=[],b={};
 if(r.cdn){nodes.cdn={t:"disc",p:[-3.3,-2.6],c:"teal",i:"globe",l:"CDN"};show.push("cdn");e.push(["u","cdn","rd",{n:1}])}
 if(r.lb){nodes.lb={t:"cube",p:[-1.6,0],c:"orange",i:"split",l:"LB",w:.8,h:42};show.push("lb");e.push(["u","lb","req",{both:1}])}
 const n=r.lb?r.srv:1;for(let i=0;i<n;i++){const id="s"+i;nodes[id]={t:"cube",p:[1.6,(i-(n-1)/2)*1.6],c:"blue",i:"server",w:.62,h:36};show.push(id);e.push([r.lb?"lb":"u",id,"req",{n:1,thin:1}]);b[id]={g:Math.min(100,appLoad*100)};if(i<6)e.push([id,"db","rd",{n:1,thin:1}])}
 nodes.db={t:"db",p:[6,0],cs:["violet","green","green"],l:"DB"+(r.shard>1?" ×"+r.shard:"")};show.push("db");b.db={g:Math.min(100,dbLoad*100)};
 for(let i=0;i<r.rep;i++){const id="r"+i;nodes[id]={t:"db",p:[8.2,(i-(r.rep-1)/2)*1.8],k:2,w:.7,cs:["green","green"],l:"R"+(i+1)};show.push(id);e.push(["db",id,"wr",{n:1,dash:1}])}
 if(r.cache){nodes.c={t:"cube",p:[4.2,-3.2],c:"yellow",i:"bolt",l:"cache",w:.7,h:34};show.push("c");b.c={t:r.hit+"% hit",c:"good"};e.push(["s0","c","rd",{n:1,thin:1}])}
 if(r.q){nodes.q={t:"queue",p:[4.2,3.2],c:"yellow",w:1.2,d:.45};show.push("q");e.push(["s0","q","wr",{n:1,thin:1}]);e.push(["q","db","wr",{n:1,thin:1}])}
 const Lb={id:"_lab",nodes,steps:[{show,e,b}]};X.conv(Lb);
 const key=Object.keys(nodes).join(",")+"|"+r.shard;const st=X.computeStates(Lb);
 if(runLab.key!==key){runLab.key=key;SCN.load(Lb,st);SCN.show(0,true)}else{SCN.load(Lb,st);SCN.show(0,false)}
}

/* ---------- glossary & about ---------- */
function renderGlossary(){
 const items=TX.glossary.map(g=>({term:L(g[0]),def:L(g[1])})).sort((a,b)=>a.term.localeCompare(b.term,lang));
 const letters=[...new Set(items.map(i=>i.term[0].toUpperCase()))];
 $("#v-glossary").innerHTML=`<div class="wrap"><div class="eyebrow">${t("glossary")}</div><h1 class="page-h">${t("gl_h")}</h1><p class="muted page-p">${t("gl_p")}</p>
  <input type="search" id="glq" placeholder="${t("search")}" aria-label="${t("search")}"><div class="gl-index">${letters.map(c=>`<a href="#gl-${encodeURIComponent(c)}" data-l="${c}">${c}</a>`).join("")}</div><div class="gl-list" id="glList"></div></div>`;
 const draw=q=>{const f=items.filter(i=>!q||(i.term+" "+i.def).toLowerCase().includes(q.toLowerCase()));const seen=new Set();
  $("#glList").innerHTML=f.length?f.map(i=>{const c=i.term[0].toUpperCase(),id=seen.has(c)?"":` id="gl-${encodeURIComponent(c)}"`;seen.add(c);return `<div class="card term"${id}><h3>${esc(i.term)}<span>${c}</span></h3><p>${md(i.def)}</p></div>`}).join(""):`<p class="muted">${t("notfound")}</p>`};
 draw("");$("#glq").oninput=e=>draw(e.target.value);
 document.querySelectorAll(".gl-index a").forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById("gl-"+encodeURIComponent(a.dataset.l));if(el)el.scrollIntoView({behavior:"smooth",block:"start"})});
}
function renderAbout(){$("#v-about").innerHTML=`<div class="wrap"><div class="eyebrow">${t("about")}</div><div class="prose">${TX.about[lang].replace("{progress}",t("progress_note")).split("{portal}").join(PORTAL)}</div></div>`}

/* ---------- boot ---------- */
function boot(){
 applyTheme(store.get("theme","light"));
 $("#themeBtn").onclick=()=>{const nt=isDark()?"light":"dark";store.set("theme",nt);applyTheme(nt)};
 $("#langBtn").onclick=e=>{e.stopPropagation();const m=$("#langMenu");m.hidden=!m.hidden;$("#langBtn").setAttribute("aria-expanded",String(!m.hidden))};
 document.addEventListener("click",()=>{$("#langMenu").hidden=true;$("#langBtn").setAttribute("aria-expanded","false")});
 $("#langMenu").onclick=e=>{const b=e.target.closest("button[data-l]");if(!b)return;lang=b.dataset.l;store.set("lang",lang);renderShell();route.prev=null;route()};
 document.addEventListener("keydown",e=>{if(!LS||!$("#v-lesson").classList.contains("on")||!$("#sxSvg"))return;if(e.target.closest&&e.target.closest("input,textarea,select"))return;if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==="ArrowRight"){$("#sxNext").click();e.preventDefault()}else if(e.key==="ArrowLeft"){step(LS.i-1);e.preventDefault()}else if(e.key==="r"||e.key==="R")SCN.replay();else if(e.key===" "){SCN.pause(SCN.playing);pauseBtn();e.preventDefault()}});
 renderShell();window.addEventListener("hashchange",route);route();
}
boot();
})();
