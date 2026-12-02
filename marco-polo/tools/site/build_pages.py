import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Gera /sheets/, /privacy/, /terms/ e /support/ em site/ a partir de pages/content.py
import os, sys, glob, json, shutil, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from content import PAGES, SHEETS, UI, UPDATED, EMAIL
BASE = 'https://www.marcopolo.website'
LANGS = [('en', 'EN', 'English'), ('pt', 'PT', 'Português'), ('es', 'ES', 'Español')]
MARK = json.load(open(os.path.join(BRAND, 'meta.json')))['mark_inner']

# fontes do app servidas pelo próprio site
os.makedirs(f'{SITE}/fonts', exist_ok=True)
for pat, fam in [('instrument-sans-latin-{w}-normal.woff2', 'is'), ('ibm-plex-mono-latin-{w}-normal.woff2', 'mono')]:
    for w in ((400, 500, 600, 700) if fam == 'is' else (400, 500)):
        src = font('instrument-sans' if fam == 'is' else 'ibm-plex-mono', w, 'woff2')
        shutil.copy(src, f'{SITE}/fonts/{fam}-{w}.woff2')
FACES = ''.join(f"@font-face{{font-family:'Instrument Sans';font-weight:{w};font-display:swap;src:url(/fonts/is-{w}.woff2) format('woff2')}}" for w in (400, 500, 600, 700)) + \
        ''.join(f"@font-face{{font-family:'IBM Plex Mono';font-weight:{w};font-display:swap;src:url(/fonts/mono-{w}.woff2) format('woff2')}}" for w in (400, 500))

CSS = FACES + """
/* Layout: cabeçalho com marca e navegação, coluna de leitura de ~68 caracteres, rodapé com contato */
:root{--bg:#f6f8f9;--surface:#ffffff;--line:#dbe2e6;--line2:#edf1f3;--fg:#15212b;--muted:#566673;--faint:#8796a2;--accent:#0d7480;--accent-soft:#e3f2f3;--amber:#f2a93b;
 --ui:"Instrument Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--mono:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0d1317;--surface:#141c21;--line:#28343c;--line2:#1d272d;--fg:#e3eaee;--muted:#9dabb5;--faint:#6b7a85;--accent:#3bb4bf;--accent-soft:#163238;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#0d1317;--surface:#141c21;--line:#28343c;--line2:#1d272d;--fg:#e3eaee;--muted:#9dabb5;--faint:#6b7a85;--accent:#3bb4bf;--accent-soft:#163238;color-scheme:dark}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 var(--ui);-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-underline-offset:2px}
a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}
.wrap{max-width:1040px;margin:0 auto;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))}
header.top{border-bottom:1px solid var(--line);background:var(--surface)}
header.top .wrap{display:flex;align-items:center;gap:12px 20px;flex-wrap:wrap;padding-block:14px}
.brand{display:flex;align-items:center;gap:9px;font-weight:700;font-size:18px;letter-spacing:-.01em;color:var(--fg);text-decoration:none}
.brand svg{width:30px;height:30px;flex-shrink:0}
nav.links{display:flex;gap:4px 16px;flex-wrap:wrap;font-size:14px;font-weight:500;margin-left:auto}
nav.links a{color:var(--muted);text-decoration:none;padding:4px 0}
nav.links a:hover,nav.links a[aria-current]{color:var(--fg)}
nav.links a[aria-current]{box-shadow:inset 0 -2px 0 var(--accent)}
.btn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;border-radius:9px;background:var(--accent);color:#fff;font:600 14px var(--ui);text-decoration:none;border:0;white-space:nowrap}
.btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
.btn[aria-disabled="true"]{background:var(--accent-soft);color:var(--accent);cursor:default}
.langs{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:9px;background:var(--surface)}
.langs button{border:0;background:transparent;color:var(--muted);font:600 12px var(--mono);letter-spacing:.04em;padding:5px 9px;border-radius:6px;cursor:pointer}
.langs button[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent)}
main{padding-block:44px 64px}
.doc{max-width:68ch}
h1{font-size:clamp(30px,4.5vw,42px);line-height:1.12;letter-spacing:-.02em;margin:0 0 10px;text-wrap:balance}
.meta{color:var(--faint);font-size:14px;margin:0 0 28px}
.lead{font-size:19px;color:var(--muted);margin:0 0 28px;max-width:58ch;text-wrap:pretty}
h2{font-size:20px;letter-spacing:-.01em;margin:36px 0 8px;text-wrap:balance}
p,ul,ol,dl{margin:0 0 14px}
ul,ol{padding-left:22px}
li{margin-bottom:8px}
code{font:14px var(--mono);background:var(--line2);padding:1px 6px;border-radius:5px;overflow-wrap:anywhere}
dt{font-weight:600;margin-top:18px}
dd{margin:4px 0 0;color:var(--muted)}
.note{border-left:3px solid var(--accent);background:var(--surface);padding:12px 16px;border-radius:0 8px 8px 0}
article[hidden]{display:none}
.js article.lang-off{display:none}
/* página do complemento */
.hero{display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
.shot{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface);box-shadow:0 16px 48px rgba(14,30,40,.12)}
.shot img{display:block;width:100%;height:auto}
.cta{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 8px}
.steps{list-style:none;counter-reset:s;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.steps li{counter-increment:s;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:18px 18px 18px 58px;position:relative;margin:0}
.steps li::before{content:counter(s);position:absolute;left:18px;top:17px;width:26px;height:26px;border-radius:50%;background:var(--accent-soft);color:var(--accent);font:600 13px var(--mono);display:grid;place-items:center}
.feats{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px 28px;padding:0;list-style:none}
.feats li{margin:0;padding:14px 0;border-top:1px solid var(--line)}
.feats b{display:block;margin-bottom:2px}
.feats span{color:var(--muted);font-size:15px}
footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px}
footer .wrap{display:flex;gap:10px 22px;flex-wrap:wrap;align-items:center;padding-block:22px}
footer a{color:var(--muted)}
footer .sp{flex:1}
@media (max-width:640px){nav.links{margin-left:0;width:100%;order:3}.lead{font-size:17px}}
"""

JS = """<script>
(function(){var d=document.documentElement;d.classList.add('js');
var L=['en','pt','es'],h=(location.hash||'').slice(1),n=(navigator.language||'en').slice(0,2).toLowerCase();
var cur=L.indexOf(h)>=0?h:(L.indexOf(n)>=0?n:'en');
function set(l){cur=l;d.lang=l==='pt'?'pt-BR':l;
 document.querySelectorAll('article[data-lang]').forEach(function(a){a.classList.toggle('lang-off',a.dataset.lang!==l)});
 document.querySelectorAll('.langs button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l)});
 document.querySelectorAll('[data-t]').forEach(function(e){var v=e.getAttribute('data-'+l);if(v)e.textContent=v});
 var t=document.querySelector('article[data-lang="'+l+'"]');if(t&&t.dataset.title)document.title=t.dataset.title;
 document.querySelectorAll('a[data-hl]').forEach(function(a){a.href=a.getAttribute('data-hl')+(l==='en'?'':'#'+l)})}
document.addEventListener('click',function(e){var b=e.target.closest('.langs button');if(b){set(b.dataset.l);history.replaceState(null,'','#'+b.dataset.l)}});
window.addEventListener('hashchange',function(){var x=location.hash.slice(1);if(L.indexOf(x)>=0)set(x)});
set(cur)})();
</script>"""

def tx(key):  # texto do cabeçalho/rodapé que muda com o idioma
    return ' '.join(f'data-{l}="{H.escape(UI[l][key])}"' for l, _, _ in LANGS)

def chrome(slug, title_en, desc_en, body, canonical):
    nav = ''.join(f'<a href="/{s}/" data-hl="/{s}/" data-t {tx(k)}{" aria-current=\"page\"" if s == slug else ""}>{H.escape(UI["en"][k])}</a>'
                  for s, k in (('sheets', 'sheets'), ('privacy', 'privacy'), ('terms', 'terms'), ('support', 'support')))
    langs = ''.join(f'<button type="button" data-l="{l}" aria-pressed="false" aria-label="{name}">{code}</button>' for l, code, name in LANGS)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{H.escape(title_en)} · Marco Polo</title>
<meta name="description" content="{H.escape(desc_en)}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#0d7480">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Marco Polo">
<meta property="og:title" content="{H.escape(title_en)} · Marco Polo"><meta property="og:description" content="{H.escape(desc_en)}">
<meta property="og:url" content="{canonical}"><meta property="og:image" content="{BASE}/og-image.png">
<link rel="preload" href="/fonts/is-400.woff2" as="font" type="font/woff2" crossorigin>
<style>{CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="/"><svg viewBox="0 0 64 64" aria-hidden="true">{MARK}</svg>Marco Polo</a>
<nav class="links" aria-label="Marco Polo">{nav}</nav>
<div class="langs" role="group" aria-label="Language">{langs}</div>
</div></header>
<main><div class="wrap">{body}</div></main>
<footer><div class="wrap">
<span>© 2026 Marco Polo</span><a href="mailto:{EMAIL}">{EMAIL}</a><span class="sp"></span>
<a href="/" data-t {tx('app')}>{UI['en']['app']}</a><a href="/privacy/" data-hl="/privacy/" data-t {tx('privacy')}>{UI['en']['privacy']}</a><a href="/terms/" data-hl="/terms/" data-t {tx('terms')}>{UI['en']['terms']}</a><a href="/support/" data-hl="/support/" data-t {tx('support')}>{UI['en']['support']}</a>
</div></footer>
{JS}
</body>
</html>
"""

def blocks(items):
    out = []
    for it in items:
        if isinstance(it, tuple) and it[0] == 'ul':
            out.append('<ul>' + ''.join(f'<li>{x}</li>' for x in it[1]) + '</ul>')
        elif isinstance(it, tuple) and it[0] == 'dl':
            out.append('<dl>' + ''.join(f'<dt>{q}</dt><dd>{a}</dd>' for q, a in it[1]) + '</dl>')
        else:
            cls = ' class="note"' if 'Google API Services User Data Policy' in it else ''
            out.append(f'<p{cls}>{it}</p>')
    return ''.join(out)

def doc_page(slug):
    P = PAGES[slug]; arts = []
    for l, _, _ in LANGS:
        secs = ''.join(f'<h2>{H.escape(t)}</h2>{blocks(b)}' for t, b in P[l])
        arts.append(f'<article class="doc" data-lang="{l}" lang="{"pt-BR" if l == "pt" else l}" data-title="{H.escape(P["title"][l])} · Marco Polo">'
                    f'<h1>{H.escape(P["title"][l])}</h1><p class="meta">{UI[l]["updated"]}: {UPDATED[l]}</p>{secs}</article>')
    os.makedirs(f'{SITE}/{slug}', exist_ok=True)
    open(f'{SITE}/{slug}/index.html', 'w').write(chrome(slug, P['title']['en'], P['desc']['en'], ''.join(arts), f'{BASE}/{slug}/'))

def sheets_page():
    S = SHEETS; arts = []
    for l, _, _ in LANGS:
        shot = f'/sheets/screens/01-gantt-{l}.png'
        feats = ''.join(f'<li><b>{H.escape(a)}</b><span>{H.escape(b)}</span></li>' for a, b in S['feat'][l])
        steps = ''.join(f'<li>{x}</li>' for x in S['how'][l])
        arts.append(f'''<article data-lang="{l}" lang="{"pt-BR" if l == "pt" else l}" data-title="{H.escape(S["title"][l])}"><div class="hero">
<div class="doc"><h1>{H.escape(S["title"][l])}</h1><p class="lead">{H.escape(S["lead"][l])}</p>
<div class="cta"><span class="btn" aria-disabled="true">{H.escape(S["cta"][l])}</span><a class="btn ghost" href="/{"" if l == "en" else l + "/"}">{UI[l]["app"]}</a></div></div>
<figure class="shot" style="margin:0"><img src="{shot}" width="1280" height="800" alt="{H.escape(S["desc"][l])}" loading="{"eager" if l == "en" else "lazy"}"></figure></div>
<h2>{H.escape(S["how_t"][l])}</h2><ol class="steps">{steps}</ol>
<h2>{H.escape(S["feat_t"][l])}</h2><ul class="feats">{feats}</ul>
<h2>{H.escape(S["priv_t"][l])}</h2><p class="note doc">{S["priv"][l]}</p></article>''')
    os.makedirs(f'{SITE}/sheets', exist_ok=True)
    open(f'{SITE}/sheets/index.html', 'w').write(chrome('sheets', S['title']['en'], S['desc']['en'], ''.join(arts), f'{BASE}/sheets/'))

for slug in ('privacy', 'terms', 'support'): doc_page(slug)
sheets_page()
# capturas da página /sheets/, a partir das capturas da listagem
from PIL import Image
os.makedirs(f'{SITE}/sheets/screens', exist_ok=True)
for l, _, _ in LANGS:
    Image.open(os.path.join(LISTING, 'screenshots', f'01-gantt-{l}.png')).resize((1280, 800), Image.LANCZOS).save(f'{SITE}/sheets/screens/01-gantt-{l}.png', optimize=True)

# mapa do site: acrescenta as páginas novas
sm = open(f'{SITE}/sitemap.xml').read()
extra = ''.join(f'  <url>\n    <loc>{BASE}/{s}/</loc>\n    <lastmod>2026-10-23</lastmod>\n  </url>\n' for s in ('sheets', 'privacy', 'terms', 'support') if f'{BASE}/{s}/' not in sm)
open(f'{SITE}/sitemap.xml', 'w').write(sm.replace('</urlset>', extra + '</urlset>'))
print('pages ok')
