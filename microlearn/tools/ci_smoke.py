# Teste de fumaça do CI: abre as páginas num Chromium sem internet externa e falha se houver erro de JavaScript.
# Uso: python3 tools/ci_smoke.py <pasta publicada>
import sys, os, threading, http.server, functools
from playwright.sync_api import sync_playwright
DIR = sys.argv[1] if len(sys.argv) > 1 else '.'
PAGES = ['', 'home/', 'portal/', 'privacy/', 'terms/', 'verify/'] + [d + '/' for d in sorted(os.listdir(DIR)) if os.path.isfile(os.path.join(DIR, d, 'index.html')) and 'data-micro-cert' in open(os.path.join(DIR, d, 'index.html'), encoding='utf-8').read()]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(H, directory=DIR))
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for p in PAGES:
        pg = b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
        r = pg.goto('http://127.0.0.1:8765/' + p); pg.wait_for_timeout(1200)
        ok = r and r.status == 200 and not errs
        print(('ok   ' if ok else 'FALHA') + ' /' + p, r and r.status, errs[:2])
        bad += 0 if ok else 1; pg.close()
    b.close()
sys.exit(1 if bad else 0)
