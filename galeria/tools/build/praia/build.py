import re, json, os, subprocess, sys, base64
sys.path.insert(0,'/home/claude/galeriabr/tools')
from fontes import face
B='/tmp/build/node_modules'
s=open('/tmp/work/praia/orig.html',encoding='utf-8').read()
# 1) remove dependências externas
s=re.sub(r'\s*<link rel="icon"[^>]*fav\.farm[^>]*/>', '\n    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27%3E%3Ctext y=%27.9em%27 font-size=%2790%27%3E🏖️%3C/text%3E%3C/svg%3E" />', s)
s=re.sub(r'\s*<link rel="preconnect"[^>]*/>','',s)
s=re.sub(r'\s*<link\s+href="https://fonts\.googleapis\.com[^"]*"\s+rel="stylesheet"\s*/>','',s)
s=re.sub(r'\s*<link\s+rel="stylesheet"\s+href="https://fonts\.googleapis\.com[^"]*"\s*/>','',s)
cfg_m=re.search(r'<script>\s*tailwind\.config\s*=\s*(\{.*?\});\s*</script>',s,re.S)
cfg=cfg_m.group(1); s=s.replace(cfg_m.group(0),'')
s=re.sub(r'\s*<script src="https://cdn\.tailwindcss\.com[^"]*"></script>','',s)
s=re.sub(r'\s*<script\s+defer\s+src="https://cdn\.jsdelivr\.net/npm/alpinejs[^"]*"\s*></script>','',s)
s=re.sub(r'<script id="dynamic-canonical">.*?</script>','<link rel="canonical" href="https://www.galer.ia.br/praia" />',s,flags=re.S)
assert 'cdn.' not in s and 'fonts.googleapis' not in s, [m.group(0) for m in re.finditer(r'https://[^"\s]*(cdn|googleapis)[^"\s]*',s)]
# 2) Tailwind compilado (somente as classes usadas)
os.makedirs('/tmp/work/praia/tw',exist_ok=True)
open('/tmp/work/praia/tw/page.html','w').write(s)
open('/tmp/work/praia/tw/tailwind.config.js','w').write('module.exports = Object.assign('+cfg+',{content:["/tmp/work/praia/tw/page.html"],plugins:[require("/tmp/build/node_modules/@tailwindcss/forms"),require("/tmp/build/node_modules/@tailwindcss/typography"),require("/tmp/build/node_modules/@tailwindcss/aspect-ratio")]});')
open('/tmp/work/praia/tw/in.css','w').write('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n')
r=subprocess.run(['npx','tailwindcss','-c','/tmp/work/praia/tw/tailwind.config.js','-i','/tmp/work/praia/tw/in.css','-o','/tmp/work/praia/tw/out.css','--minify'],cwd='/tmp/build',capture_output=True,text=True)
assert r.returncode==0, r.stderr[-800:]
tw=open('/tmp/work/praia/tw/out.css').read()
# 3) fontes
fonts='\n'.join([face('inter','Inter',w) for w in (300,400,500,600,700)]+[face('outfit','Outfit',w) for w in (400,600,700,800,900)]+[face('noto-sans','Noto Sans',400)]+[face('jetbrains-mono','JetBrains Mono',w) for w in (400,600)])
# 4) ícones Material Symbols como máscara SVG
names=set(re.findall(r'material-symbols-outlined[^>]*>\s*([a-z_0-9]+)\s*<',s))
names|=set(re.findall(r"'([a-z][a-z_0-9]{2,30})'",s))|set(re.findall(r'"([a-z][a-z_0-9]{2,30})"',s))
D=B+'/@material-symbols/svg-400/outlined/'
icons={}
for n in sorted(names):
    p=D+n+'.svg'
    if os.path.exists(p):
        path=re.search(r'<path d="([^"]+)"',open(p).read()).group(1)
        icons[n]=path
icons.update({k:re.search(r'<path d="([^"]+)"',open(D+k+'.svg').read()).group(1) for k in ['home','light_mode','dark_mode','close','menu','language']})
print('icons',len(icons))
icojs='window.__ICO='+json.dumps(icons,separators=(',',':'))+';'+r'''
(function(){function enc(p){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="'+p+'"/></svg>')+'")'}
var cache={};function up(el){var n=(el.textContent||'').trim();if(el.__ico===n)return;el.__ico=n;var p=window.__ICO[n];if(!p){el.style.removeProperty('--ico');return}el.style.setProperty('--ico',cache[n]||(cache[n]=enc(p)))}
function all(r){(r.querySelectorAll?r:document).querySelectorAll('.material-symbols-outlined').forEach(up)}
document.addEventListener('DOMContentLoaded',function(){all(document);new MutationObserver(function(ms){ms.forEach(function(m){var t=m.target.nodeType===3?m.target.parentNode:m.target;if(t&&t.classList&&t.classList.contains('material-symbols-outlined'))up(t);if(m.addedNodes)m.addedNodes.forEach(function(x){if(x.nodeType===1){if(x.classList.contains('material-symbols-outlined'))up(x);all(x)}})})}).observe(document.body,{childList:true,subtree:true,characterData:true})})})();'''
icocss='.material-symbols-outlined{display:inline-block;position:relative;width:1em;height:1em;overflow:hidden;text-indent:-9999px;white-space:nowrap;vertical-align:-.15em;flex-shrink:0}.material-symbols-outlined::before{content:"";position:absolute;inset:0;background:currentColor;-webkit-mask:var(--ico) center/contain no-repeat;mask:var(--ico) center/contain no-repeat;text-indent:0}'
alp=open(B+'/alpinejs/dist/cdn.min.js').read()
head_inj='<style>/* Fontes: SIL OFL 1.1 */\n'+fonts+'\n'+tw+'\n'+icocss+'</style>\n<script>'+icojs+'</script>\n'
i=s.index('</head>'); s=s[:i]+head_inj+s[i:]
# Alpine no fim do body (antes dos blocos do acervo), depois do script do app
j=s.rfind('</body>'); s=s[:j]+'<script>'+alp.replace('</script','<\\/script')+'</script>\n'+s[j:]
s=re.sub(r'<meta name="viewport" content="[^"]*"\s*/?>','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />',s,count=1)
open('/tmp/work/praia/built.html','w',encoding='utf-8').write(s); print('ok',len(s.encode()))
