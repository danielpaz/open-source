D.ops = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" data-a="kill" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer">kubectl delete pod</button><button type="button" data-a="fail" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer">node fail</button><button type="button" data-a="scale" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer">scale +1</button></div>
<div data-n style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:1"></div>
<div data-s style="font:12px ui-monospace,Menlo,monospace;opacity:.8"></div></div>`;
  const N=[{n:'node-1',up:1},{n:'node-2',up:1},{n:'node-3',up:1}];let P=[],want=3,seq=0,timer=null;
  const id=()=>'web-'+(++seq).toString(36)+Math.random().toString(36).slice(2,5);
  const free=()=>{const up=N.filter(n=>n.up);up.sort((a,b)=>P.filter(p=>p.node===a.n).length-P.filter(p=>p.node===b.n).length);return up[0]&&up[0].n};
  const box=st.querySelector('[data-n]'),stat=st.querySelector('[data-s]');
  const col={Running:'#2E9E6A',Creating:'#D69E2E'};
  const draw=()=>{box.innerHTML=N.map(n=>`<div style="border:1.5px dashed ${n.up?'var(--line,#ccc)':'#DC2626'};border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:5px;${n.up?'':'background:repeating-linear-gradient(135deg,#fde8e8 0 6px,transparent 6px 12px)'}"><b style="font:11px ui-monospace,monospace">${n.n}${n.up?'':' · DOWN'}</b>${P.filter(p=>p.node===n.n).map(p=>`<span style="border:1px solid ${col[p.ph]};border-radius:6px;padding:3px 5px;font:11px ui-monospace,monospace">${p.id}<br><small style="opacity:.7">${p.ph}</small></span>`).join('')}</div>`).join('');
    const r=P.filter(p=>p.ph==='Running').length;stat.textContent=`deployment/web  desired ${want} · ready ${r}`};
  const tick=()=>{P.forEach(p=>{if(p.ph==='Creating')p.ph='Running'});P=P.filter(p=>N.find(n=>n.n===p.node).up);
    while(P.length<want){const nd=free();if(!nd)break;P.push({id:id(),node:nd,ph:'Creating'})}while(P.length>want)P.pop();draw();
    if(P.some(p=>p.ph!=='Running')||P.length<want){clearTimeout(timer);timer=setTimeout(tick,700)}};
  st.querySelector('[data-a="kill"]').onclick=()=>{P.shift();draw();clearTimeout(timer);timer=setTimeout(tick,500)};
  st.querySelector('[data-a="fail"]').onclick=e=>{const up=N.filter(n=>n.up);if(up.length>1){up[0].up=0;e.target.textContent='node up';}else{N.forEach(n=>n.up=1);e.target.textContent='node fail'}draw();clearTimeout(timer);timer=setTimeout(tick,600)};
  st.querySelector('[data-a="scale"]').onclick=()=>{want=want>=6?3:want+1;tick()};
  tick(); return null; };
