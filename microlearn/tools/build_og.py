#!/usr/bin/env python3
"""Imagens de compartilhamento (Open Graph, 1200×630) de cada curso, do portal, da landing e de /learn/.
Fotografa a tela inicial real de cada página (tema claro, inglês) e grava og/<id>.jpg; depois aponta
og:image para https://app.microlearn.website/og/<id>.jpg (antes apontava para www.microlearn.website, que dá 404)
e acrescenta og:image/twitter:image onde faltam. Idempotente.
Uso: python3 tools/build_og.py [ids...]   (requer playwright + chromium)"""
import os, re, sys, glob, threading, http.server, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'https://app.microlearn.website/og/'
SKIP = {'install', 'verify', 'privacy', 'terms', 'progress', 'learn', 'marketplace', 'gs', 'src', 'tools'}
pages = [d for d in sorted(os.listdir(ROOT)) if os.path.isfile(os.path.join(ROOT, d, 'index.html')) and d not in SKIP]
if len(sys.argv) > 1: pages = [p for p in pages if p in sys.argv[1:]]

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
os.makedirs(os.path.join(ROOT, 'og'), exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for p in pages:
        ctx = b.new_context(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        ctx.add_init_script("try{localStorage.setItem('microlearn.prefs',JSON.stringify({theme:'light',lang:'en',t:Date.now()}))}catch(e){}")
        pg = ctx.new_page()
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
        pg.goto('http://127.0.0.1:%d/%s/' % (port, p)); pg.wait_for_timeout(2500)
        pg.evaluate('()=>{window.scrollTo(0,0);for(const s of document.querySelectorAll("main,#app,.main,[data-scroll]"))try{s.scrollTop=0}catch(e){}}')
        pg.screenshot(path=os.path.join(ROOT, 'og', p + '.jpg'), type='jpeg', quality=82)
        ctx.close()
        print('og/%s.jpg' % p)
    b.close()
# learn/ usa a imagem do portal
for p in pages:
    f = os.path.join(ROOT, p, 'index.html')
    s = open(f, encoding='utf-8').read(); o = s
    s = s.replace('https://www.microlearn.website/og/', APP)
    img = APP + p + '.jpg'
    if 'property="og:image"' not in s:
        s = s.replace('</title>', '</title>\n<meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' % img, 1)
    if 'name="twitter:image"' not in s:
        s = s.replace('</title>', '</title>\n<meta name="twitter:image" content="%s">' % img, 1)
    if 'name="twitter:card"' not in s:
        s = s.replace('</title>', '</title>\n<meta name="twitter:card" content="summary_large_image">', 1)
    if s != o: open(f, 'w', encoding='utf-8').write(s)
