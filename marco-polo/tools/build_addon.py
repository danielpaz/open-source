import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Gera addon/apps-script/App.html (cliente do complemento do Sheets) a partir do app principal.
import os
src = open(SRC_APP).read()
client = open(ADDON_CLIENT).read()

i = src.index('<style>'); j = src.index('</style>') + len('</style>')
style = src[i:j]; body = src[j:].lstrip('\n')
body = body[body.index('</noscript>') + len('</noscript>'):].lstrip('\n')

def rep(s, a, b, n=1):
    c = s.count(a)
    assert c == n, (a[:80], c)
    return s.replace(a, b)

# cabeçalho: indicador de salvamento; tela de carregamento
body = rep(body, '<div class="prefs">', '<span class="savest" id="savest" hidden role="status" aria-live="polite"></span>\n    <div class="prefs">')
body = rep(body, '<div id="app">', '<div class="loadov" id="loading"><i class="spin big"></i></div>\n<div id="app">')
# portfólio único: sem excluir portfólio e sem mover projetos entre portfólios
body = rep(body, ",'-',[t('rename'),()=>renamePf(id)],[t('delPfBtn'),()=>delPf(id),'danger']]", ",'-',[t('rename'),()=>renamePf(id)]]")
body = rep(body, ",[t('moveTo'),()=>moveProj(id)],'-',[t('delProjBtn')", ",'-',[t('delProjBtn')")
body = rep(body, "  [t('moveTo'),()=>moveProj(state.id)],\n", "")
body = rep(body, "  [t('csvGuide'),()=>openCsv(true)],\n", "  [t('csvGuide'),()=>openCsv(true)],\n  [t('reloadSheet'),reloadFromSheet],\n")
# portfólio vazio: oferecer o projeto de exemplo
body = rep(body, "<button class=\"btn primary\" data-newpj=\"${f.id}\">${I.plus}${t('newProject')}</button></div>`;",
           "<button class=\"btn primary\" data-newpj=\"${f.id}\">${I.plus}${t('newProject')}</button><button class=\"btn top-tg\" id=\"pf-sample\">${t('addSample')}</button></div>`;")
body = rep(body, "$('#pfv').addEventListener('click',e=>{", "$('#pfv').addEventListener('click',e=>{if(e.target.closest('#pf-sample'))return addSample();")
# links abrem fora do diálogo do Sheets
body = body.replace('<a class="mail"', '<a class="mail" target="_blank" rel="noopener"')
body = body.replace('<a class="mail big"', '<a class="mail big" target="_blank" rel="noopener"')
# abertura: os dados vêm da planilha
boot = "store=loadAll();\napplyI18n();\napplySide();\nshowView();\nif(store.view==='project'){state=projOf(store.current);render();goToday()}else renderPortfolio();\nrenderSide();\n"
body = rep(body, boot, "store=fixStore({portfolios:[{id:'ss',name:'',open:true}],projects:[],view:'portfolio',pf:'ss'});\n" + client + "\nloadFromSheet();\n")

css = """<style>
:root{color-scheme:light}
body{margin:0;font-size:14px;font-family:system-ui,sans-serif}
img{max-width:100%}
[hidden]{display:none!important}
.savest{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);white-space:nowrap}
.savest.error{color:var(--crit)}
.savest svg.i{width:14px;height:14px;color:var(--accent)}
.savest button{border:0;background:transparent;color:var(--accent);font:inherit;font-weight:600;cursor:pointer;padding:0;text-decoration:underline}
.spin{width:12px;height:12px;border-radius:50%;border:2px solid var(--line);border-top-color:var(--accent);animation:mpspin .8s linear infinite;display:inline-block;flex-shrink:0}
.spin.big{width:28px;height:28px;border-width:3px}
@keyframes mpspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation-duration:2.4s}}
.loadov{position:fixed;inset:0;z-index:80;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--muted);font-size:14px;padding:24px;text-align:center}
.loadov b{color:var(--fg);font-size:16px}
#s-addpf{display:none!important}
</style>
"""
html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Marco Polo</title>
<script>window.MP_LANG=(navigator.language||'en').slice(0,2).toLowerCase()</script>
{css}{style}
</head>
<body>
{body}
</body>
</html>
"""
out = p('addon', 'apps-script', 'App.html')
open(out, 'w').write(html)
print('App.html', len(html), 'bytes')
