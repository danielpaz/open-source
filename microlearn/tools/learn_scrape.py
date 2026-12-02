# Extrai o texto renderizado das lições (rota #/lesson/<id>) de cada curso em EN/PT/ES, para tools/learn_clean.py.
#   OUT=raw.json python3 tools/learn_scrape.py git py sql ...
import sys, json, threading, http.server, functools, time, os
from playwright.sync_api import sync_playwright
DIR=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',int(os.environ.get('PORT','8768'))),functools.partial(H,directory=DIR))
threading.Thread(target=srv.serve_forever,daemon=True).start()
plats=sys.argv[1:]
out={}
if os.path.exists(os.environ.get('OUT','scrape.json')): out=json.load(open(os.environ.get('OUT','scrape.json')))
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for p in plats:
        res={}
        for lang in ['en','pt','es']:
            ctx=b.new_context()
            ctx.add_init_script("localStorage.setItem('microlearn.prefs',JSON.stringify({theme:'light',lang:'%s',t:Date.now()}))"%lang)
            pg=ctx.new_page()
            pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
            pg.goto('http://127.0.0.1:'+os.environ.get('PORT','8768')+f'/{p}/');pg.wait_for_timeout(1500)
            c=pg.evaluate('()=>{const c=window.__MICRO_CERT;return c?{link:!!c.link,lessons:c.lessons.map(l=>({id:l.id,t:l.t}))}:null}')
            meta=pg.evaluate('()=>({lang:document.documentElement.lang,title:document.title,desc:(document.querySelector("meta[name=description]")||{}).content||"",home:(document.querySelector("main")||document.body).innerText.slice(0,3000)})')
            les={}
            if c and c['link']:
                for l in c['lessons']:
                    pg.evaluate(f'()=>{{location.hash="#/lesson/{l["id"]}"}}');pg.wait_for_timeout(700)
                    t=pg.evaluate('()=>(document.querySelector("main")||document.body).innerText')
                    les[l['id']]=t[:8000]
            res[lang]={'cert':c,'meta':meta,'lessons':les}
            ctx.close()
        out[p]=res
        n=len(res['en']['lessons']); print(p,n,res['pt']['meta']['lang'],flush=True)
        json.dump(out,open(os.environ.get('OUT','scrape.json'),'w'),ensure_ascii=False)
    b.close()
