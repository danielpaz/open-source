D.agile = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<label style="display:flex;gap:10px;align-items:center;font-weight:600">WIP <input type="range" min="1" max="10" value="3" data-w style="accent-color:#B45309;flex:1"><b data-v>3</b></label>
<div data-b style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;flex:1"></div>
<p data-o style="margin:0;font-weight:600"></p></div>`;
  const $=s=>st.querySelector(s);
  const draw=()=>{const w=+$('[data-w]').value,team=3,eff=1/(1+0.3*Math.max(0,w/team-1)),th=Math.min(w,team)*eff/2,lt=w/th;$('[data-v]').textContent=w;
    const col=(n,k,c)=>`<div style="border:1px solid #ddd;border-radius:10px;padding:6px;background:var(--surface-2,#f4f2ec)"><small style="font-weight:700">${n}</small><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${'<i style="width:22px;height:14px;border-radius:3px;background:'+c+'"></i>'.repeat(k)}</div></div>`;
    $('[data-b]').innerHTML=col('To do',Math.max(0,12-w),'#bbb')+col('Doing',w,'#B45309')+col('Done',Math.round(th*6),'#16A34A');
    $('[data-o]').textContent='Lead time ≈ '+lt.toFixed(1)+' days per item';};
  $('[data-w]').oninput=draw; draw(); return null; };
