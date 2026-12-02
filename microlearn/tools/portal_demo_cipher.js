D.cipher = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<input data-t value="Attack at dawn" style="font:14px ui-monospace,Menlo,monospace;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--surface-2,#f2f0ea);color:inherit">
<label style="display:flex;gap:8px;align-items:center;font-size:12px">Shift <b data-v>3</b><input type="range" min="0" max="25" value="3" data-r style="flex:1;accent-color:#9F1239"></label>
<div data-a style="display:grid;grid-template-columns:repeat(13,1fr);gap:2px;font:600 11px ui-monospace,monospace;text-align:center"></div>
<pre data-o style="margin:0;font:15px/1.5 ui-monospace,Menlo,monospace;padding:10px 12px;border-radius:10px;background:#10151F;color:#E6EDF6;white-space:pre-wrap"></pre></div>`;
  const $=s=>st.querySelector(s),AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let k=3;
  const enc=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[A-Z]/g,c=>AZ[(c.charCodeAt(0)-65+k)%26]);
  const draw=()=>{$('[data-o]').textContent=enc($('[data-t]').value);$('[data-a]').innerHTML=[...AZ].slice(0,13).map((c,i)=>`<span style="padding:3px 0;border-radius:4px;background:var(--surface-2,#eee)">${c}<br><b style="color:#9F1239">${AZ[(i+k)%26]}</b></span>`).join('')};
  $('[data-r]').oninput=e=>{k=+e.target.value;$('[data-v]').textContent=k;draw()};$('[data-t]').oninput=draw;
  ['keydown','keyup','keypress'].forEach(t=>$('[data-t]').addEventListener(t,e=>e.stopPropagation()));
  draw(); return null; };
