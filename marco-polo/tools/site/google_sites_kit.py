# Gera dist/google-sites/: kit para criar /sheets, /privacy, /terms e /support no Google Sites
# (o Google Sites não aceita upload de HTML; o kit traz o texto pronto para colar e as imagens).
import sys, os, re, html as H, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from paths import p
from content import PAGES, SHEETS, UPDATED, UI, EMAIL
BASE = 'https://www.marcopolo.website'
OUT = sys.argv[1] if len(sys.argv) > 1 else p('dist', 'google-sites')
LANGS = [('en','English'),('pt','Português'),('es','Español')]
def fix(s):  # links absolutos e sem barra final (padrão do Google Sites)
    s = re.sub(r'href="/(privacy|terms|support|sheets)/(#\w+)?"', lambda m: f'href="{BASE}/{m.group(1)}"', s)
    s = s.replace('<code>', '<b>').replace('</code>', '</b>')
    return s
def blocks(items):
    o = []
    for it in items:
        if isinstance(it, tuple) and it[0] == 'ul': o.append('<ul>' + ''.join(f'<li>{fix(x)}</li>' for x in it[1]) + '</ul>')
        elif isinstance(it, tuple) and it[0] == 'dl': o.append(''.join(f'<p><b>{q}</b><br>{fix(a)}</p>' for q, a in it[1]))
        else: o.append(f'<p>{fix(it)}</p>')
    return ''.join(o)
def lang_nav():
    return ''
pages = []
for slug, name in (('privacy','Privacy'),('terms','Terms'),('support','Support')):
    P = PAGES[slug]; body = ''
    for l, ln in LANGS:
        body += f'<h1>{H.escape(P["title"][l])}</h1><p><i>{UI[l]["updated"]}: {UPDATED[l]}</i></p>'
        body += ''.join(f'<h2>{H.escape(t)}</h2>{blocks(b)}' for t, b in P[l])
        if l != 'es': body += '<hr>'
    pages.append((slug, name, P['title']['en'], body))
S = SHEETS; body = ''
for l, ln in LANGS:
    body += f'<h1>{H.escape(S["title"][l])}</h1><p>{H.escape(S["lead"][l])}</p><p><b>{H.escape(S["cta"][l])}</b></p>'
    body += f'<p><i>[imagem: 01-gantt-{l}.png]</i></p>'
    body += f'<h2>{S["how_t"][l]}</h2><ol>' + ''.join(f'<li>{x}</li>' for x in S['how'][l]) + '</ol>'
    body += f'<h2>{S["feat_t"][l]}</h2><ul>' + ''.join(f'<li><b>{H.escape(a)}:</b> {H.escape(b)}</li>' for a, b in S['feat'][l]) + '</ul>'
    body += f'<h2>{S["priv_t"][l]}</h2><p>{fix(S["priv"][l])}</p>'
    if l != 'es': body += '<hr>'
pages.insert(0, ('sheets', 'Sheets', S['title']['en'], body))
footer = f'<p><a href="{BASE}/privacy">Privacy</a> · <a href="{BASE}/terms">Terms</a> · <a href="{BASE}/support">Support</a> · <a href="{BASE}/sheets">Marco Polo for Google Sheets</a> · <a href="mailto:{EMAIL}">{EMAIL}</a></p>'
secs = ''
for i, (slug, name, title, body) in enumerate(pages, 1):
    secs += f'''<section><header><span class="n">{i}</span><div><h3>Página “{name}”</h3>
<p>Nome da página: <b>{name}</b> · Caminho personalizado: <b>{slug}</b> → <span class="url">{BASE}/{slug}</span></p></div>
<button data-t="c{i}">Copiar conteúdo</button></header><div class="content" id="c{i}">{body}</div></section>'''
secs += f'''<section><header><span class="n">5</span><div><h3>Rodapé do site</h3><p>Em qualquer página, role até o fim e clique em <b>Adicionar rodapé</b> (Add footer). Ele aparece em todas as páginas.</p></div>
<button data-t="c5">Copiar conteúdo</button></header><div class="content" id="c5">{footer}</div></section>'''
doc = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marco Polo · Kit Google Sites</title><style>
:root{{--bg:#f4f6f7;--card:#fff;--ink:#16202a;--mut:#5b6773;--line:#dde3e8;--acc:#0f6b6b}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0f1418;--card:#172027;--ink:#e6edf2;--mut:#93a1ad;--line:#2a3640;--acc:#4fb3b0}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,sans-serif}}
main{{max-width:860px;margin:0 auto;padding:24px 16px 60px}} h1.t{{font-size:22px;margin:0 0 6px}} .lead{{color:var(--mut);margin:0 0 20px}}
section{{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:0 0 18px;overflow:hidden}}
header{{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-bottom:1px solid var(--line)}}
header h3{{margin:0 0 2px;font-size:16px}} header p{{margin:0;color:var(--mut);font-size:13px}} header div{{flex:1;min-width:0}}
.n{{flex:none;width:26px;height:26px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px}}
.url{{font-family:ui-monospace,monospace;word-break:break-all}}
button{{flex:none;border:0;border-radius:8px;background:var(--acc);color:#fff;padding:8px 12px;font:600 13px system-ui;cursor:pointer}}
.content{{padding:6px 18px 14px;max-height:260px;overflow:auto;font-size:14px}} .content h1{{font-size:20px}} .content h2{{font-size:16px}}
.content a{{color:var(--acc)}}
</style></head><body><main><h1 class="t">Kit para o Google Sites</h1>
<p class="lead">Para cada página: clique em <b>Copiar conteúdo</b>, crie a página no Google Sites, insira uma <b>Caixa de texto</b> e cole com Ctrl+V. Títulos, negrito, listas e links são mantidos.</p>
{secs}</main><script>
document.querySelectorAll('button[data-t]').forEach(b=>b.onclick=async()=>{{
 const el=document.getElementById(b.dataset.t);const h=el.innerHTML,t=el.innerText;
 try{{await navigator.clipboard.write([new ClipboardItem({{'text/html':new Blob([h],{{type:'text/html'}}),'text/plain':new Blob([t],{{type:'text/plain'}})}})]);}}
 catch(e){{const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');s.removeAllRanges();}}
 const o=b.textContent;b.textContent='Copiado ✓';setTimeout(()=>b.textContent=o,1500);}});
</script></body></html>'''
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/kit-google-sites.html','w').write(doc)
print('ok')
img = os.path.join(OUT, 'imagens'); os.makedirs(img, exist_ok=True)
for l, _ in LANGS:
    shutil.copy(p('dist', 'site', 'sheets', 'screens', f'01-gantt-{l}.png'), img)
print('kit Google Sites ok:', OUT)
