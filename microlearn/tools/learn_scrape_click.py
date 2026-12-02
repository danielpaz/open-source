# Como learn_scrape.py, para cursos sem rota #/lesson/<id> (ds, gdev, stats): abre cada lição clicando no título.
#   OUT=raw_click.json python3 tools/learn_scrape_click.py ds gdev stats
import sys, json, threading, http.server, functools, os
from playwright.sync_api import sync_playwright
DIR=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
PORT=int(os.environ.get('PORT','8781'))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(H,directory=DIR))
threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT=os.environ.get('OUT','c.json'); out=json.load(open(OUT)) if os.path.exists(OUT) else {}
langs=os.environ.get('LANGS','en,pt,es').split(',')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for p in sys.argv[1:]:
        res={}
        for lang in langs:
            ctx=b.new_context(viewport={'width':1280,'height':900})
            ctx.add_init_script("localStorage.setItem('microlearn.prefs',JSON.stringify({theme:'light',lang:'%s',t:Date.now()}))"%lang)
            pg=ctx.new_page()
            pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
            pg.goto(f'http://127.0.0.1:{PORT}/{p}/');pg.wait_for_timeout(1500)
            c=pg.evaluate('()=>{const c=window.__MICRO_CERT;return c?{lessons:c.lessons.map(l=>({id:l.id,t:l.t}))}:null}')
            les={}
            for l in c['lessons']:
                title=l['t'][lang] if isinstance(l['t'],dict) else l['t']
                pg.goto(f'http://127.0.0.1:{PORT}/{p}/');pg.wait_for_timeout(1000)
                before=pg.evaluate('()=>document.body.innerText')
                ok=False
                for attempt in range(2):
                    loc=pg.get_by_text(title)
                    n=loc.count();cands=[]
                    for i in range(min(n,15)):
                        el=loc.nth(i)
                        try:
                            if el.is_visible(): cands.append((len(el.inner_text()),i))
                        except Exception: pass
                    for _,i in sorted(cands):
                        try: loc.nth(i).click(timeout=2000);ok=True;break
                        except Exception: pass
                    if ok: break
                    # try opening a lessons/tracks view
                    for lab in ['Lessons','Lições','Lecciones','Tracks','Trilhas','Rutas','Learn','Aprender','Start','Começar','Empezar','Comenzar']:
                        b2=pg.get_by_role('button',name=lab)
                        if b2.count() and b2.first.is_visible():
                            try: b2.first.click(timeout=1500);pg.wait_for_timeout(600);break
                            except Exception: pass
                pg.wait_for_timeout(900)
                t=pg.evaluate('()=>document.body.innerText')
                les[l['id']]=t[:9000] if ok and t!=before and title in t else ''
            res[lang]={'cert':c,'lessons':les}
            print(p,lang,sum(1 for v in les.values() if v),'/',len(les),flush=True)
            ctx.close()
        out[p]=res; json.dump(out,open(OUT,'w'),ensure_ascii=False)
    b.close()
