D.career = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<p data-o style="margin:0;padding:12px 14px;border-radius:12px;background:var(--surface-2,#f2f0ea);font-size:15px;line-height:1.45"></p>
<div data-c style="display:flex;flex-direction:column;gap:6px"></div>
<div style="height:8px;border-radius:9px;background:var(--surface-2,#eee);overflow:hidden"><i data-m style="display:block;height:100%;background:#0F766E;transition:width .3s"></i></div></div>`;
  const $=s=>st.querySelector(s);const P=[['Start with an action verb','Responsible for','Grew'],['Say what you worked on','social media.',"the café's Instagram"],['Add a number','','from 2,000 to 15,000 followers'],['Say how','','with short recipe videos.']];const on=new Set();
  const draw=()=>{$('[data-o]').textContent=P.map((p,i)=>on.has(i)?p[2]:p[1]).filter(Boolean).join(' ');$('[data-m]').style.width=(on.size/4*100)+'%'};
  $('[data-c]').innerHTML=P.map((p,i)=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-i="${i}" style="accent-color:#0F766E;width:16px;height:16px">${p[0]}</label>`).join('');
  st.querySelectorAll('[data-i]').forEach(c=>c.onchange=()=>{c.checked?on.add(+c.dataset.i):on.delete(+c.dataset.i);draw()});
  draw(); return null; };
