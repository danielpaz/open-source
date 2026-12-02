import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
os.makedirs(SITE, exist_ok=True)
import re,os,json,html
BASE='https://www.marcopolo.website'; TODAY='2026-10-22'
src=open(SRC_APP).read()
i=src.index('<style>'); j=src.index('</style>')+len('</style>')
style=src[i:j]; body=src[j:].lstrip('\n')
assert body.startswith('<noscript>')
body=body[body.index('</noscript>')+len('</noscript>'):].lstrip('\n')
L={
 'en':dict(path='/',hl='en',og='en_US',img='og-image.png',
   title='Marco Polo · Free Gantt chart and project portfolio manager',
   desc='Free online Gantt chart and project manager. Plan tasks and subtasks, link dependencies, see the critical path, manage portfolios of projects and export to PNG or CSV. No sign-up: it runs in your browser.',
   alt='Marco Polo Gantt chart with tasks, dependencies and the critical path',
   nojs='Marco Polo is a free project management app that runs entirely in your browser. Turn on JavaScript to use it.',
   feats=['Gantt chart with drag-and-drop scheduling','Parent tasks and subtasks with WBS numbering','Finish-to-start dependencies with automatic rescheduling','Critical path and slack','Portfolios with multiple projects and a portfolio overview','Custom task colors','Export to PNG image','CSV import and export','Light and dark themes','English, Portuguese and Spanish','Built-in user guide']),
 'pt':dict(path='/pt/',hl='pt-BR',og='pt_BR',img='og-image-pt.png',
   title='Marco Polo · Gráfico de Gantt e gestão de portfólio de projetos grátis',
   desc='Gráfico de Gantt e gerenciador de projetos online e gratuito. Planeje tarefas e subtarefas, ligue dependências, veja o caminho crítico, gerencie portfólios de projetos e exporte em PNG ou CSV. Sem cadastro: funciona no navegador.',
   alt='Gráfico de Gantt do Marco Polo com tarefas, dependências e caminho crítico',
   nojs='O Marco Polo é um app gratuito de gestão de projetos que roda inteiro no navegador. Ative o JavaScript para usá-lo.',
   feats=['Gráfico de Gantt com ajuste de datas por arrastar','Tarefas-mãe e subtarefas com numeração EAP','Dependências término-início com reprogramação automática','Caminho crítico e folga','Portfólios com vários projetos e visão geral','Cores personalizadas por tarefa','Exportação em imagem PNG','Importação e exportação em CSV','Temas claro e escuro','Inglês, português e espanhol','Guia do usuário integrado']),
 'es':dict(path='/es/',hl='es',og='es_ES',img='og-image-es.png',
   title='Marco Polo · Diagrama de Gantt y gestión de portafolios de proyectos gratis',
   desc='Diagrama de Gantt y gestor de proyectos en línea y gratuito. Planifica tareas y subtareas, enlaza dependencias, ve la ruta crítica, gestiona portafolios de proyectos y exporta a PNG o CSV. Sin registro: funciona en el navegador.',
   alt='Diagrama de Gantt de Marco Polo con tareas, dependencias y ruta crítica',
   nojs='Marco Polo es una app gratuita de gestión de proyectos que funciona por completo en el navegador. Activa JavaScript para usarla.',
   feats=['Diagrama de Gantt con ajuste de fechas arrastrando','Tareas madre y subtareas con numeración EDT','Dependencias fin-inicio con reprogramación automática','Ruta crítica y holgura','Portafolios con varios proyectos y vista general','Colores personalizados por tarea','Exportación como imagen PNG','Importación y exportación en CSV','Temas claro y oscuro','Inglés, portugués y español','Guía del usuario integrada']),
}
e=lambda v:html.escape(v,quote=True)
alts=''.join(f'<link rel="alternate" hreflang="{v["hl"]}" href="{BASE}{v["path"]}">\n' for v in L.values())+f'<link rel="alternate" hreflang="x-default" href="{BASE}/">\n'
reset='<style>\n:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\nbody{margin:0;font-size:14px;font-family:system-ui,sans-serif}\nimg{max-width:100%}\n[hidden]{display:none!important}\n</style>\n'
for lang,v in L.items():
    url=BASE+v['path']
    ld={"@context":"https://schema.org","@type":"WebApplication","name":"Marco Polo","url":url,"image":f"{BASE}/{v['img']}","description":v['desc'],"inLanguage":v['hl'],
        "applicationCategory":"BusinessApplication","applicationSubCategory":"Project management","operatingSystem":"Any (web browser)","browserRequirements":"Requires JavaScript",
        "isAccessibleForFree":True,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"featureList":v['feats'],"publisher":{"@type":"Organization","name":"Marco Polo","email":"marcopolo.website@proton.me","logo":f"{BASE}/icon-512.png"}}
    ogalts=''.join(f'<meta property="og:locale:alternate" content="{w["og"]}">\n' for k,w in L.items() if k!=lang)
    langs=' · '.join(f'<a href="{w["path"]}" hreflang="{w["hl"]}">{n}</a>' for (k,w),n in zip(L.items(),['English','Português','Español']))
    noscript=f'<noscript><div class="nojs"><h2>{e(v["title"])}</h2><p>{e(v["nojs"])}</p><ul>'+''.join(f'<li>{e(x)}</li>' for x in v['feats'])+f'</ul><p>{langs}</p><p>✉ <a href="mailto:marcopolo.website@proton.me">marcopolo.website@proton.me</a></p></div></noscript>\n'
    head=f'''<!doctype html>
<html lang="{v["hl"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(v["title"])}</title>
<meta name="description" content="{e(v["desc"])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
{alts}<meta name="application-name" content="Marco Polo">
<meta name="apple-mobile-web-app-title" content="Marco Polo">
<meta name="theme-color" content="#eef2f4">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Marco Polo">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(v["title"])}">
<meta property="og:description" content="{e(v["desc"])}">
<meta property="og:image" content="{BASE}/{v["img"]}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(v["alt"])}">
<meta property="og:locale" content="{v["og"]}">
{ogalts}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(v["title"])}">
<meta name="twitter:description" content="{e(v["desc"])}">
<meta name="twitter:image" content="{BASE}/{v["img"]}">
<meta name="twitter:image:alt" content="{e(v["alt"])}">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
<script>window.MP_LANG='{lang}'</script>
{reset}{style}
</head>
<body>
{noscript}{body}
</body>
</html>
'''
    d=SITE+v['path']; os.makedirs(d,exist_ok=True); open(d+'index.html','w').write(head)
# favicon, manifesto, robots, sitemap
import shutil
for f in ['favicon.svg','favicon.ico','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','marcopolo-logo.svg','marcopolo-logo-dark.svg','marcopolo-mark.svg']: shutil.copy(os.path.join(BRAND,f),os.path.join(SITE,f))
for f in ['favicon-48.png']:
    if os.path.exists(os.path.join(SITE,f)): os.remove(os.path.join(SITE,f))
json.dump({"name":"Marco Polo","short_name":"Marco Polo","description":L['en']['desc'],"lang":"en","start_url":"/","scope":"/","display":"standalone","background_color":"#eef2f4","theme_color":"#0d7480","categories":["productivity","business"],
  "icons":[{"src":"/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"/icon-maskable-192.png","sizes":"192x192","type":"image/png","purpose":"maskable"},{"src":"/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"},{"src":"/favicon.svg","sizes":"any","type":"image/svg+xml"}]},
  open(SITE+'/site.webmanifest','w'),ensure_ascii=False,indent=1)
open(SITE+'/robots.txt','w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
xl=''.join(f'    <xhtml:link rel="alternate" hreflang="{w["hl"]}" href="{BASE}{w["path"]}"/>\n' for w in L.values())+f'    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/"/>\n'
open(SITE+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+''.join(f'  <url>\n    <loc>{BASE}{v["path"]}</loc>\n    <lastmod>{TODAY}</lastmod>\n{xl}  </url>\n' for v in L.values())+'</urlset>\n')
# redirecionamento do domínio sem www para o www
open(SITE+'/CNAME','w').write('www.marcopolo.website\n')  # GitHub Pages
open(SITE+'/_redirects','w').write('https://marcopolo.website/* https://www.marcopolo.website/:splat 301!\nhttp://marcopolo.website/* https://www.marcopolo.website/:splat 301!\n')  # Netlify
print('ok')
