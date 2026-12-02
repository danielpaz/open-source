/*DEMOS4*/
D.term = st => {
  const FS={"notes.txt":"Meeting with Ana on Monday\nBuy coffee\nFix the login bug","sales.csv":"date,city,product\n11-01,Recife,coffee\n11-01,Lima,tea\n11-02,Bogota,coffee\n11-03,Lima,coffee"};
  st.innerHTML=`<div class="tdemo" style="background:#111;color:#E5E7EB;border-radius:12px;padding:14px;font:13px/1.5 ui-monospace,Menlo,monospace;height:100%;min-height:240px;display:flex;flex-direction:column"><div class="tout" style="flex:1;overflow:auto;white-space:pre-wrap"></div><label style="display:flex;gap:6px"><span style="color:#5BD58A">learner@micro:~$</span><input aria-label="command" style="flex:1;background:none;border:0;color:inherit;font:inherit;outline:none" value="grep coffee sales.csv | wc -l"></label></div>`;
  const out=st.querySelector(".tout"), inp=st.querySelector("input");
  const run1=(c,i)=>{ const a=c.trim().split(/\s+/), f=a[0];
    if(f==="ls") return Object.keys(FS).join("  "); if(f==="pwd") return "/home/learner"; if(f==="echo") return a.slice(1).join(" ");
    if(f==="cat") return a[1]?(FS[a[1]]??`cat: ${a[1]}: No such file`):(i??"");
    if(f==="grep"){ const src=a[2]?FS[a[2]]:i; return (src||"").split("\n").filter(l=>l.includes(a[1]||"")).join("\n"); }
    if(f==="wc") return String((i||"").split("\n").filter(Boolean).length);
    if(f==="sort") return (i||"").split("\n").sort().join("\n"); if(f==="head") return (a[1]?FS[a[1]]:i||"").split("\n").slice(0,3).join("\n");
    return f?`${f}: try ls, cat, grep, wc, sort, head, echo, pwd`:""; };
  const run=c=>c.split("|").reduce((acc,part)=>run1(part,acc),undefined);
  const go=()=>{ const c=inp.value; out.textContent+=`$ ${c}\n${run(c)}\n`; inp.value=""; out.scrollTop=1e9; };
  inp.onkeydown=e=>{ if(e.key==="Enter") go(); }; go(); return null; };
D.sys = st => {
  st.innerHTML=`<div style="display:grid;gap:12px;padding:6px"><label>Cache hit rate <b class="hv">0%</b><input type="range" min="0" max="95" value="0" style="width:100%"></label><svg viewBox="0 0 400 120" style="width:100%"><rect x="10" y="40" width="80" height="40" rx="8" fill="var(--c-sys)" opacity=".15" stroke="var(--c-sys)"/><text x="50" y="65" text-anchor="middle" font-size="13" fill="currentColor">App</text><rect x="160" y="40" width="80" height="40" rx="8" fill="var(--c-sys)" opacity=".15" stroke="var(--c-sys)"/><text x="200" y="65" text-anchor="middle" font-size="13" fill="currentColor">Cache</text><rect x="310" y="40" width="80" height="40" rx="8" fill="var(--c-sys)" opacity=".15" stroke="var(--c-sys)"/><text x="350" y="65" text-anchor="middle" font-size="13" fill="currentColor">DB</text><line x1="90" y1="60" x2="160" y2="60" stroke="currentColor"/><line class="dbl" x1="240" y1="60" x2="310" y2="60" stroke="currentColor"/></svg><p class="sres" style="margin:0;font-weight:600"></p></div>`;
  const r=st.querySelector("input"), hv=st.querySelector(".hv"), res=st.querySelector(".sres"), dbl=st.querySelector(".dbl");
  const up=()=>{ const h=+r.value/100, lat=Math.round(h*2+(1-h)*80), load=Math.round((1-h)*1000); hv.textContent=r.value+"%"; dbl.setAttribute("stroke-width",1+6*(1-h)); res.textContent=`≈ ${lat} ms per read · ${load} DB queries/s of 1,000`; };
  r.oninput=up; up(); return null; };
D.algo = st => {
  const A=Array.from({length:32},(_,i)=>i*3+2); let target=A[(Math.random()*32)|0];
  st.innerHTML=`<div style="padding:6px"><p style="margin:0 0 8px">Find <b class="tg"></b> with binary search: <button type="button" class="btn sb">Step</button> <button type="button" class="btn rs">Reset</button> <span class="cnt"></span></p><div class="row" style="display:grid;grid-template-columns:repeat(16,1fr);gap:3px"></div></div>`;
  const row=st.querySelector(".row"), cnt=st.querySelector(".cnt"); let lo,hi,mid,n,done;
  const draw=()=>{ row.innerHTML=A.map((v,i)=>`<span style="text-align:center;font-size:12px;padding:4px 0;border-radius:6px;border:1px solid var(--line,#ccc);${i<lo||i>hi?"opacity:.25;":""}${i===mid?"background:var(--c-algo);color:#fff;":""}">${v}</span>`).join(""); cnt.textContent=`looks: ${n}${done?" · found!":""}`; st.querySelector(".tg").textContent=target; };
  const reset=()=>{ lo=0;hi=31;mid=-1;n=0;done=false; target=A[(Math.random()*32)|0]; draw(); };
  st.querySelector(".sb").onclick=()=>{ if(done||lo>hi) return; mid=(lo+hi)>>1; n++; if(A[mid]===target) done=true; else if(A[mid]<target) lo=mid+1; else hi=mid-1; draw(); };
  st.querySelector(".rs").onclick=reset; reset(); return null; };
D.ml = st => {
  const pts=Array.from({length:14},(_,i)=>{const x=i/13; return [x, .5+.35*Math.sin(x*5)+(Math.random()-.5)*.18];});
  st.innerHTML=`<div style="padding:6px"><label>Polynomial degree <b class="dv">1</b><input type="range" min="1" max="12" value="1" style="width:100%"></label><svg viewBox="0 0 400 200" style="width:100%;background:var(--surface,#fff);border-radius:10px"><path class="fit" fill="none" stroke="var(--c-ml)" stroke-width="2.5"/><g class="pts"></g></svg><p class="mres" style="margin:4px 0 0;font-weight:600"></p></div>`;
  const X=x=>10+x*380, Y=y=>190-y*180;
  st.querySelector(".pts").innerHTML=pts.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="currentColor"/>`).join("");
  const fit=d=>{ const n=d+1, M=Array.from({length:n},()=>Array(n+1).fill(0));
    pts.forEach(([x,y])=>{ for(let i=0;i<n;i++){ for(let j=0;j<n;j++) M[i][j]+=x**(i+j); M[i][n]+=y*x**i; } });
    for(let i=0;i<n;i++) M[i][i]+=1e-6;
    for(let i=0;i<n;i++){ let p=i; for(let r=i+1;r<n;r++) if(Math.abs(M[r][i])>Math.abs(M[p][i])) p=r; [M[i],M[p]]=[M[p],M[i]]; for(let r=0;r<n;r++) if(r!==i){ const f=M[r][i]/M[i][i]; for(let c=i;c<=n;c++) M[r][c]-=f*M[i][c]; } }
    return M.map((r,i)=>r[n]/r[i]); };
  const up=()=>{ const d=+st.querySelector("input").value, w=fit(d), f=x=>w.reduce((s,c,i)=>s+c*x**i,0);
    st.querySelector(".dv").textContent=d;
    st.querySelector(".fit").setAttribute("d",Array.from({length:101},(_,k)=>{const x=k/100; return (k?"L":"M")+X(x)+","+Y(Math.max(-.2,Math.min(1.2,f(x))));}).join(""));
    const err=Math.sqrt(pts.reduce((s,[x,y])=>s+(f(x)-y)**2,0)/pts.length);
    st.querySelector(".mres").textContent=`training error ${err.toFixed(3)} · ${d>7?"overfitting: wiggles between the points":d<3?"underfitting: too simple":"a good fit"}`; };
  st.querySelector("input").oninput=up; up(); return null; };
/*/DEMOS4*/
