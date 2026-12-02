# Gera standalone/marcopolo.html a partir de src/app.html
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Gera marcopolo.html: um único arquivo que funciona offline, sem nenhum recurso externo
src=open(SRC_APP).read()
i=src.index('<style>'); j=src.index('</style>')+len('</style>')
style=src[i:j]; body=src[j:].lstrip('\n')
body=body[body.index('</noscript>')+len('</noscript>'):].lstrip('\n')  # o aviso sem JS fica em inglês abaixo
FAV="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' width='64' height='64'%3E%3Crect width='64' height='64' rx='14' fill='%230d7480'/%3E%3Crect x='10' y='14' width='26' height='9' rx='4.5' fill='%23ffffff'/%3E%3Crect x='18' y='27.5' width='26' height='9' rx='4.5' fill='%23ffffff'/%3E%3Crect x='26' y='41' width='13' height='9' rx='4.5' fill='%23ffffff'/%3E%3Cpath d='M49.5 37 L58 45.5 L49.5 54 L41 45.5 Z' fill='%23f2a93b'/%3E%3C/svg%3E"
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Marco Polo</title>
<meta name="description" content="Gantt chart and project portfolio manager that runs entirely offline in a single file.">
<meta name="application-name" content="Marco Polo">
<meta name="theme-color" content="#eef2f4">
<link rel="icon" type="image/svg+xml" href="{FAV}">
<style>
:root{{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}
body{{margin:0;font-size:14px;font-family:system-ui,sans-serif}}
img{{max-width:100%}}
[hidden]{{display:none!important}}
</style>
{style}
</head>
<body>
<noscript><div class="nojs"><h2>Marco Polo</h2><p>Turn on JavaScript to use Marco Polo. / Ative o JavaScript para usar o Marco Polo. / Activa JavaScript para usar Marco Polo.</p><p>marcopolo.website@proton.me</p></div></noscript>
{body}
</body>
</html>
'''
os.makedirs(p('standalone'),exist_ok=True)
open(p('standalone','marcopolo.html'),'w').write(html)
print(len(html),'bytes')
