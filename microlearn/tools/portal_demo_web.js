D.web = st => {
  st.innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%;min-height:240px;padding:6px"><textarea aria-label="HTML and CSS" spellcheck="false" style="font:12px/1.5 ui-monospace,Menlo,monospace;background:#14161C;color:#E8ECF3;border:0;border-radius:10px;padding:10px;resize:none"></textarea><iframe title="preview" sandbox="" style="width:100%;height:100%;border:1px solid var(--line,#ddd);border-radius:10px;background:#fff"></iframe></div>`;
  const ta=st.querySelector("textarea"), fr=st.querySelector("iframe");
  ta.value=`<style>\n  .row { display: flex; gap: 8px; }\n  .card { flex: 1; padding: 14px;\n    background: #FFF7ED; border-radius: 10px; }\n  h1 { color: #C2410C; }\n</style>\n<h1>Café Aroma</h1>\n<div class="row">\n  <div class="card">Espresso</div>\n  <div class="card">Latte</div>\n  <div class="card">Mocha</div>\n</div>`;
  const run=()=>{fr.srcdoc='<body style="font:15px system-ui;margin:12px">'+ta.value+'</body>'};
  ta.oninput=run; run(); return null; };
