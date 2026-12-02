import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Capturas da listagem: o App.html real do complemento num Chromium, com o google.script.run simulado
import os, json
from playwright.sync_api import sync_playwright
APP = 'file://' + p('addon', 'apps-script', 'App.html')
OUT = os.path.join(LISTING, 'screenshots'); os.makedirs(OUT, exist_ok=True)
T = {
 'en': dict(pf='Product portfolio 2026', mob='Mobile app', csv='CSV…', site='Company website redesign', lang='en-US'),
 'pt': dict(pf='Portfólio de produto 2026', mob='App mobile', csv='CSV…', site='Novo site institucional', lang='pt-BR'),
 'es': dict(pf='Portafolio de producto 2026', mob='App móvil', csv='CSV…', site='Nuevo sitio web corporativo', lang='es-ES')}

MOCK = """
window.__mp={pf:%s,lang:%s};
window.google={script:{host:{close(){}},get run(){let ok,fail;const p=new Proxy({},{get(_,n){
 if(n==='withSuccessHandler')return f=>{ok=f;return p};if(n==='withFailureHandler')return f=>{fail=f;return p};
 return(...a)=>setTimeout(()=>{if(n==='mpLoad')ok&&ok({portfolio:{name:window.__mp.pf},projects:[],road:null,roadEdits:{},user:{},lang:window.__mp.lang,start:'project'});else ok&&ok({ok:true})},30)}});return p}}};
"""

with sync_playwright() as pw:
    for lg, v in T.items():
        loc = v['lang'].replace('-', '_') + '.UTF-8'
        br = pw.chromium.launch(args=[f"--lang={v['lang']}"], env={**os.environ, 'LANG': loc, 'LANGUAGE': v['lang'].replace('-', '_'), 'LC_ALL': loc})
        ctx = br.new_context(viewport={'width': 1280, 'height': 800}, device_scale_factor=2, locale=v['lang'])
        pg = ctx.new_page()
        pg.add_init_script(MOCK % (json.dumps(v['pf']), json.dumps(lg)))
        pg.goto(APP); pg.wait_for_selector('#loading', state='hidden')
        pg.click('#pf-sample'); pg.wait_for_timeout(300)
        # segundo projeto, a partir do modelo de CSV
        pg.click('#b-more'); pg.locator('#menu [data-i]', has_text=v['csv']).first.click()
        pg.click('[data-m=tpl]'); pg.click('[data-m=asnew]'); pg.wait_for_timeout(200)
        pg.fill('#pname', v['site']); pg.dispatch_event('#pname', 'input'); pg.wait_for_timeout(100)
        pg.locator('.pjn').first.click(); pg.wait_for_timeout(200)
        pg.locator('.row', has_text=v['mob']).first.click(); pg.wait_for_timeout(200)
        hide_toast = "document.getElementById('toast').hidden=true"
        shot = lambda n: (pg.wait_for_timeout(350), pg.evaluate(hide_toast), pg.screenshot(path=f'{OUT}/{n}-{lg}.png'))
        pg.click('#b-side'); pg.wait_for_timeout(150); pg.click('#b-today')
        shot('01-gantt')
        pg.click('#b-road'); pg.wait_for_selector('#v-road:not([hidden])'); shot('02-roadmap')
        pg.click('#r-edit'); shot('03-roadmap-editor')
        pg.click('#r-back'); pg.click('#b-side'); pg.locator('[data-pf]').first.click(); pg.wait_for_selector('#v-pf:not([hidden])'); shot('04-portfolio')
        pg.click('#pf-road'); pg.wait_for_selector('#v-road:not([hidden])'); shot('05-portfolio-roadmap')
        pg.click('#r-back'); pg.locator('.pjn').first.click(); pg.click('#b-side'); pg.wait_for_timeout(150)
        pg.click('#b-theme'); pg.locator('.row', has_text=v['mob']).first.click(); pg.click('#b-today'); shot('06-gantt-dark')
        pg.click('#b-theme')
        ctx.close()
        br.close()
print('ok', sorted(os.listdir(OUT)))
