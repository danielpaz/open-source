D.math = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<label style="display:flex;gap:8px;align-items:center;font-size:12px">θ <b data-v>40°</b><input type="range" min="0" max="360" step="5" value="40" data-r style="flex:1;accent-color:#4338CA"></label>
<svg data-s viewBox="0 0 400 200" style="width:100%;height:auto"></svg><div data-o style="font:13px ui-monospace,Menlo,monospace"></div></div>`;
  const $=s=>st.querySelector(s);
  const draw=th=>{const t=th*Math.PI/180,cx=90,cy=100,R=70,px=cx+R*Math.cos(t),py=cy-R*Math.sin(t);let w='';for(let d=0;d<=th;d+=4)w+=(d?'L':'M')+(180+d*0.6).toFixed(1)+' '+(cy-R*Math.sin(d*Math.PI/180)).toFixed(1);
   $('[data-s]').innerHTML=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".4"/><line x1="10" x2="390" y1="${cy}" y2="${cy}" stroke="currentColor" stroke-opacity=".3"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="currentColor" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" stroke="#2563EB" stroke-width="4"/><line x1="${px}" y1="${cy}" x2="${px}" y2="${py}" stroke="#DC2626" stroke-width="4"/><path d="${w}" fill="none" stroke="#DC2626" stroke-width="3"/><line x1="${px}" y1="${py}" x2="${180+th*0.6}" y2="${py}" stroke="currentColor" stroke-dasharray="3 3" stroke-opacity=".5"/><circle cx="${px}" cy="${py}" r="5" fill="#4338CA"/>`;
   $('[data-o]').innerHTML=`<span style="color:#2563EB">cos θ = ${Math.cos(t).toFixed(3)}</span> · <span style="color:#DC2626">sin θ = ${Math.sin(t).toFixed(3)}</span>`};
  $('[data-r]').oninput=e=>{$('[data-v]').textContent=e.target.value+'°';draw(+e.target.value)};
  draw(40); return null; };
