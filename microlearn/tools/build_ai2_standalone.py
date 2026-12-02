# AI2.Micro standalone: Blockly embedded, no Microlearn footer/prefs hub, "supported by appinventor.org", offline download.
import re, sys
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def cut_script(s, attr):
    i = s.index('<script ' + attr) if ('<script ' + attr) in s else s.index('<script ' + attr.split()[0])
    j = s.index('</script>', i) + len('</script>')
    return s[:i] + s[j:]
# 1) remove the Microlearn footer (links to the other platforms) and the shared-preferences hub (external iframe)
for a in ('data-micro-foot>', 'data-micro-prefs>'):
    assert s.count('<script ' + a) == 1, a
    i = s.index('<script ' + a); j = s.index('</script>', i) + 9; s = s[:i] + s[j:]
# 2) Blockly embedded instead of jsDelivr
i = s.index('<script data-blockly-cdn>'); j = s.index('</script>', i) + 9
core = open('/tmp/bl/package/blockly_compressed.js', encoding='utf-8').read()
msg = open('/tmp/bl/package/msg/en.js', encoding='utf-8').read()
assert '</script' not in core.lower() and '</script' not in msg.lower()
emb = ('<script data-blockly-embedded>/* Blockly 10.4.3, Apache-2.0, (c) Google LLC. Embedded so this file works offline. */\n' + core +
       '\n</script>\n<script>' + msg + '\nwindow.loadBlockly=function(){return Promise.resolve();};</script>')
s = s[:i] + emb + s[j:]
# 3) leftover relative addresses inside an embed go to this site, not to the Microlearn portal
s = s.replace('var SITE = "https://www.microlearn.website/";', 'var SITE = "https://sites.google.com/view/ai2micro/";', 1)
old_own = 'return u.origin === location.origin && u.protocol !== "about:"; }'
assert s.count(old_own) == 1
s = s.replace(old_own, 'return u.origin === location.origin && !/^(about|blob|data):$/.test(u.protocol); }', 1)
# 4) support strip + footer text + offline download
old = "$('#footTxt').textContent=t.footer.replace('{g}','Microlearn');"
assert s.count(old) == 1
s = s.replace(old, "if(window.__ai2sa)__ai2sa(S.lang);else $('#footTxt').textContent=t.footer.replace('{g}','AI2.Micro');", 1)
strip = '''<div class="sa-bar" id="saBar"><div class="wrap sa-in"><span class="sa-sup"><span id="saSup"></span> <a href="https://www.appinventor.org/" target="_blank" rel="noopener"><b>appinventor.org</b> ↗</a></span><span class="sa-r"><a class="sa-cta" id="saCta" href="https://www.microlearn.website/ai2" target="_blank" rel="noopener"><span id="saCtaT"></span> <b>microlearn.website/ai2</b> ↗</a><button class="sa-dl" id="saDl" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span id="saDlT"></span></button></span></div></div>
'''
h = '\n</div></header>\n'
assert s.count(h) == 1, s.count(h)
s = s.replace(h, h + strip, 1)
css = '''<style data-ai2-standalone>
.sa-bar{border-bottom:1px solid var(--line);background:var(--surface);font-size:13px;color:var(--muted)}
.sa-in{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:7px;padding-bottom:7px}
.sa-sup a{color:var(--fg);text-decoration:none}.sa-sup a:hover{text-decoration:underline}
.sa-dl{display:inline-flex;align-items:center;gap:6px;font:inherit;font-weight:700;color:var(--fg);background:transparent;border:1px solid var(--line);border-radius:8px;padding:5px 10px;cursor:pointer}
.sa-dl:hover{background:color-mix(in srgb,currentColor 7%,transparent)}.sa-dl svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sa-dl[disabled]{opacity:.6;cursor:progress}
.sa-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sa-cta{display:inline-block;line-height:1.4;font-weight:600;color:var(--brand-text);background:var(--brand-soft);border:1px solid var(--brand);border-radius:8px;padding:5px 10px;text-decoration:none}
.sa-cta:hover{text-decoration:underline}.sa-cta b{font-weight:800}
</style>
<script data-ai2-standalone>
/* AI2.Micro standalone (2026-11-15): supported by appinventor.org; the page downloads itself as ai2.micro.html for offline use.
   2026-11-18: CTA to the Microlearn version (www.microlearn.website/ai2). */
(function(){
  var RAW="https://raw.githubusercontent.com/danielpaz/microlearn-app/main/ai2.micro.html",PAGES="https://app.microlearn.website/ai2.micro.html";
  var TX={en:["Supported by","Download ai2.micro.html (works offline)","Downloading…","Independent educational project, supported by appinventor.org. App Inventor is an open-source project of MIT.","Offline version · supported by","Also on Microlearn, with more micro-courses:"],
   pt:["Com apoio de","Baixar ai2.micro.html (funciona offline)","Baixando…","Projeto educacional independente, com apoio de appinventor.org. App Inventor é um projeto do MIT, com licença aberta.","Versão offline · com apoio de","Também no Microlearn, com outros micro-cursos:"],
   es:["Con el apoyo de","Descargar ai2.micro.html (funciona sin conexión)","Descargando…","Proyecto educativo independiente, con el apoyo de appinventor.org. App Inventor es un proyecto del MIT, con licencia abierta.","Versión sin conexión · con el apoyo de","También en Microlearn, con otros microcursos:"],
   zh:["支持：","下载 ai2.micro.html（可离线使用）","正在下载…","独立教育项目，由 appinventor.org 支持。App Inventor 是麻省理工学院（MIT）的开源项目。","离线版 · 支持：","也在 Microlearn 上，还有更多微课程："],
   yue:["支持：","下載 ai2.micro.html（可離線使用）","下載緊…","獨立教育項目，由 appinventor.org 支持。App Inventor 係麻省理工學院（MIT）嘅開源項目。","離線版 · 支持：","Microlearn 都有，仲有更多微課程："],
   id:["Didukung oleh","Unduh ai2.micro.html (bisa offline)","Mengunduh…","Proyek pendidikan independen, didukung oleh appinventor.org. App Inventor adalah proyek sumber terbuka dari MIT.","Versi offline · didukung oleh","Juga di Microlearn, dengan kursus mikro lainnya:"],
   hi:["सहयोग:","ai2.micro.html डाउनलोड करें (ऑफ़लाइन चलता है)","डाउनलोड हो रहा है…","स्वतंत्र शैक्षिक परियोजना, appinventor.org के सहयोग से। App Inventor, MIT की एक ओपन-सोर्स परियोजना है।","ऑफ़लाइन संस्करण · सहयोग:","Microlearn पर भी, और माइक्रो-कोर्स के साथ:"],
   ko:["후원:","ai2.micro.html 다운로드 (오프라인 사용)","다운로드 중…","독립 교육 프로젝트, appinventor.org 후원. App Inventor는 MIT의 오픈 소스 프로젝트입니다.","오프라인 버전 · 후원:","Microlearn에서도, 더 많은 마이크로 강좌와 함께:"]};
  var offline=location.protocol==="file:",L="en",busy=false;
  function $(i){return document.getElementById(i);}
  window.__ai2sa=function(l){L=TX[l]?l:"en";var t=TX[L];
    if($("saSup"))$("saSup").textContent=offline?t[4]:t[0];
    if($("saCtaT"))$("saCtaT").textContent=t[5];
    if($("saDlT"))$("saDlT").textContent=busy?t[2]:t[1];
    if($("saDl"))$("saDl").hidden=offline;
    if($("footTxt"))$("footTxt").textContent=t[3];};
  function save(blob){var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="ai2.micro.html";a.target="_self";
    a.click();setTimeout(function(){URL.revokeObjectURL(u);},8000);}  /* detached link: the click never reaches window, so no embed click handler can turn it into a tab */
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#saDl");if(!b||busy)return;e.preventDefault();
    busy=true;b.disabled=true;__ai2sa(L);
    fetch(RAW,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.text();})
      .then(function(t){save(new Blob([t],{type:"text/html;charset=utf-8"}));})
      .catch(function(){try{window.open(PAGES,"_blank","noopener");}catch(x){}})
      .then(function(){busy=false;b.disabled=false;__ai2sa(L);});});
})();
</script>
'''
s = s.replace('</head>', css + '</head>', 1)
# 5) meta: this version lives at sites.google.com/view/ai2micro/ai2
s = s.replace('https://www.microlearn.website/ai2/', 'https://sites.google.com/view/ai2micro/ai2')
s = s.replace('<link rel="canonical" href="https://www.microlearn.website/ai2/">', '<link rel="canonical" href="https://sites.google.com/view/ai2micro/ai2">')
s = s.replace('route standard v3.1 (2026-11-15; menu loop fix)', 'route standard v3.1 (2026-11-15; menu loop fix; AI2 standalone)', 1)
open(out, 'w', encoding='utf-8').write(s)
print(len(s), 'microlearn refs:', s.count('microlearn.website'))
