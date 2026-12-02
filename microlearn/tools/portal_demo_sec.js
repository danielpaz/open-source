D.sec = st => {
  st.innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;height:100%;min-height:240px;padding:6px;font:13px system-ui">
<label style="font-weight:600">Password <input data-p type="text" value="Brasil2026!" autocomplete="off" spellcheck="false" style="width:100%;box-sizing:border-box;margin-top:4px;padding:9px 11px;border:1.5px solid #ccc;border-radius:9px;font:600 15px ui-monospace,monospace"></label>
<div style="height:10px;border-radius:9px;background:var(--surface-2,#eee);overflow:hidden"><i data-m style="display:block;height:100%;transition:width .3s"></i></div>
<p data-o style="margin:0;font-weight:600"></p><small style="opacity:.7">Simulated in your browser. Nothing is sent.</small></div>`;
  const $=s=>st.querySelector(s);
  const draw=()=>{const pw=$('[data-p]').value;let pool=0;if(/[a-z]/.test(pw))pool+=26;if(/[A-Z]/.test(pw))pool+=26;if(/\d/.test(pw))pool+=10;if(/[^a-zA-Z0-9]/.test(pw))pool+=33;
    let g=/^[A-Za-z]+\d{1,4}[!@#$%*.]?$/.test(pw)?8e10:Math.pow(pool||1,pw.length)/2;const words=pw.split(/[\s\-_.]+/).filter(w=>/^[a-z]{3,}$/i.test(w));if(words.length>=4)g=Math.pow(7776,words.length)/2;
    const s=g/1e10,y=s/3.15e7,txt=!pw?'—':s<60?Math.max(1,Math.round(s))+' seconds':s<86400?Math.round(s/3600)+' hours':y<1?Math.round(s/86400)+' days':y<1e4?Math.round(y)+' years':'longer than the universe';
    const lv=!pw?0:s<3600?1:y<1?2:y<100?3:4;const c=['#ddd','#DC2626','#F59E0B','#84CC16','#16A34A'][lv];$('[data-m]').style.width=lv*25+'%';$('[data-m]').style.background=c;$('[data-o]').textContent='Crack time (leaked fast hash): '+txt;};
  const i=$('[data-p]');['keydown','keyup','keypress'].forEach(e=>i.addEventListener(e,x=>x.stopPropagation()));i.oninput=draw; draw(); return null; };
