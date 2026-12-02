D.api = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<div style="display:flex;flex-wrap:wrap;gap:6px" data-b></div>
<pre data-q style="margin:0;font:12.5px/1.5 ui-monospace,Menlo,monospace;padding:9px 11px;border-radius:10px;background:var(--surface-2,#f2f0ea);white-space:pre-wrap"></pre>
<pre data-r style="margin:0;flex:1;font:12.5px/1.5 ui-monospace,Menlo,monospace;padding:9px 11px;border-radius:10px;background:#10151F;color:#DCE3EE;white-space:pre-wrap;overflow:auto"></pre></div>`;
  const $=s=>st.querySelector(s);let orders=[],n=0;
  const R=[['GET /v1/menu/2',()=>[200,{id:2,name:'Latte',price:4}]],
   ['POST /v1/orders\nContent-Type: application/json\n\n{"item": 2, "qty": 1}',()=>{const o={id:++n,item:'Latte',qty:1,status:'received'};orders.push(o);return[201,o]}],
   ['PATCH /v1/orders/1\nContent-Type: application/json\n\n{"status": "ready"}',()=>{const o=orders.find(x=>x.id===1);if(!o)return[404,{error:'not_found'}];o.status='ready';return[200,o]}],
   ['DELETE /v1/orders/1',()=>{const i=orders.findIndex(x=>x.id===1);if(i<0)return[404,{error:'not_found'}];orders.splice(i,1);return[204,null]}],
   ['GET /v1/drinks',()=>[404,{error:'not_found'}]]];
  const RS={200:'OK',201:'Created',204:'No Content',404:'Not Found'},C={2:'#6EE7A0',4:'#FBBF24'};
  $('[data-b]').innerHTML=R.map((r,i)=>`<button type="button" data-i="${i}" style="font:600 12px ui-monospace,monospace;border:1px solid var(--line,#ddd);background:var(--surface,#fff);color:inherit;border-radius:999px;padding:5px 10px;cursor:pointer">${r[0].split('\n')[0]}</button>`).join('');
  const go=i=>{const [q,f]=R[i];const [s,b]=f();$('[data-q]').textContent=q;$('[data-r]').innerHTML=`<b style="color:${C[String(s)[0]]}">HTTP/1.1 ${s} ${RS[s]}</b>`+(b?'\n\n'+JSON.stringify(b,null,2).replace(/</g,'&lt;'):'')};
  st.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));go(0); return null; };
