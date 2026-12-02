D.ai = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<div style="font:14px ui-monospace,Menlo,monospace;padding:9px 11px;border-radius:10px;background:var(--surface-2,#f2f0ea)" data-t></div>
<label style="display:flex;gap:8px;align-items:center;font-size:12px">Temperature <b data-v>1.0</b><input type="range" min="0.1" max="2" step="0.1" value="1" data-r style="flex:1"></label>
<div data-b style="display:flex;flex-direction:column;gap:5px"></div>
<div style="display:flex;gap:6px"><button type="button" data-a="n" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer">Next word →</button><button type="button" data-a="r" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer">Reset</button></div></div>`;
  const M={'a':{coffee:4,latte:2,tea:2,cake:1},'coffee':{',':2,with:1,'.':1},'latte':{',':1,with:1},'tea':{'.':1},'cake':{',':1,'.':1},',':{please:3},'please':{'.':1},'with':{milk:2},'milk':{'.':1,and:1},'and':{a:1}};
  let txt='I would like a',T=1;const $=s=>st.querySelector(s);
  const dist=()=>{const last=txt.split(' ').pop().toLowerCase().replace(/[^a-z,.]/g,'')||'a';const c=M[last]||{'.':1};const e=Object.entries(c).map(([k,n])=>[k,Math.pow(n,1/T)]);const z=e.reduce((s,x)=>s+x[1],0);return e.map(([k,v])=>[k,v/z]).sort((a,b)=>b[1]-a[1])};
  const draw=()=>{$('[data-t]').textContent=txt+' ▍';$('[data-b]').innerHTML=dist().map(([w,p])=>`<div style="display:grid;grid-template-columns:70px 1fr 40px;gap:8px;align-items:center"><code>${w}</code><span style="height:8px;border-radius:9px;background:var(--surface-2,#eee);overflow:hidden"><i style="display:block;height:100%;width:${Math.round(p*100)}%;background:#6D28D9"></i></span><span style="font:11px ui-monospace,monospace;opacity:.7">${Math.round(p*100)}%</span></div>`).join('')};
  $('[data-r]').oninput=e=>{T=+e.target.value;$('[data-v]').textContent=T.toFixed(1);draw()};
  $('[data-a="n"]').onclick=()=>{if(/\.$/.test(txt))return;const d=dist();let x=Math.random(),s=0,w=d[d.length-1][0];for(const[k,p]of d){s+=p;if(x<=s){w=k;break}}txt+=/^[,.]$/.test(w)?w:' '+w;draw()};
  $('[data-a="r"]').onclick=()=>{txt='I would like a';draw()};
  draw(); return null; };
