"""Monta uma plataforma .Micro nova a partir do casco do Sys.Micro (CSS, menu, rotas, Nano, rodapé, preferências)
+ um motor próprio (window.EN, com a mesma API de cena) + conteúdo em Python. Uso: python3 build_micro.py term"""
import json, re, sys, importlib, os
KIT = os.path.dirname(os.path.abspath(__file__))
APPDIR = '/home/claude/microlearn-app'
sys.path.insert(0, KIT)
P = importlib.import_module(sys.argv[1] + '_cfg').CFG
C = importlib.import_module(P['content'])
src = open(APPDIR + '/sys/index.html', encoding='utf-8').read()

def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90]); return s.replace(a, b)

def seg(s, start, end):
    i = s.index(start); j = s.index(end, i); return i, j

# ---------- quiz: correct option goes to position a (A/B/C balanced by the author) ----------
LESSONS = []
mods = []
for mi, m in enumerate(C.MODS):
    ls = []
    for l in m['lessons']:
        q = l['qz'][0]
        L = dict(id=l['id'], min=l.get('min', P['min']), lvl=['beginner', 'intermediate', 'advanced'].index(m['level']) + 1,
                 title=l['title'], sub=l['sub'], mets=[], legend=[], learn=[[t, k] for t, k in l['learn']],
                 steps=l['steps'], qz=[{'q': q[0], 'o': q[1], 'a': q[2], 'w': q[3]}])
        for k in ('seed', 'v'):
            if k in l: L[k] = l[k]
        if 'seed' not in L and getattr(C, 'SEED', None) is not None: L['seed'] = C.SEED
        ls.append(L); LESSONS.append((mi, l))
    mods.append({'title': m['title'], 'lessons': ls})
SD = {'mods': mods}

# ---------- texts ----------
ui = json.load(open(KIT + '/sys_ui.json'))
for lg in ('en', 'pt', 'es'):
    ui[lg].update(P['ui'][lg])
TX = {'modDesc': [m['desc'] for m in C.MODS], 'modLevel': [m['level'] for m in C.MODS], 'modIcon': [m['icon'] for m in C.MODS],
      'ui': ui, 'about': P['about'], 'glossary': [[g[0], g[1]] for g in C.GLOSSARY],
      'app': {'key': P['key'], 'name': P['name'], 'title': P['title'], 'hero': P['hero'], 'heroMs': P.get('heroMs', 4200), 'labIcon': P['labIcon']},
      'chips': [[c[0], c[1]] for c in getattr(C, 'CHIPS', [])], 'labData': getattr(C, 'LABDATA', None)}
if getattr(C, 'SEED', None) is not None: TX['seed'] = C.SEED

# ---------- app code (Sys.Micro app, made generic) ----------
app = open(KIT + '/app_sys.js', encoding='utf-8').read()
app = rep(app, "const D=window.SD, X=window.SX, TX=window.SYS;", "const D=window.SD, X=window.SX, E=window.EN, TX=window.SYS;")
app = rep(app, 'const APP={key:"sysmicro",name:"Sys.Micro"};', 'const APP=TX.app;')
app = rep(app, 'X.conv(l)', 'E.conv(l)')
app = app.replace('X.computeStates', 'E.computeStates').replace('X.Scene', 'E.Scene').replace('X.conv(Lb)', 'E.conv(Lb)')
app = rep(app, 'X.setLang(LIX());', 'X.setLang(LIX());E.setLang(LIX());')
app = rep(app, 'X.setTheme(th);', 'X.setTheme(th);E.setTheme(th);')
app = rep(app, '"Sys.Micro · System design in step-by-step animated lessons"', 'APP.title')
app = rep(app, '<svg class="sx-svg" id="hvSvg" preserveAspectRatio="xMidYMid meet"></svg>', '<div class="sx-svg en-stage" id="hvSvg"></div>')
app = rep(app, '<svg class="sx-svg" id="sxSvg" preserveAspectRatio="xMidYMid meet"></svg>', '<div class="sx-svg en-stage" id="sxSvg"></div>')
app = rep(app, 'href="#/lesson/load-balancing"', 'href="#/lesson/${APP.hero}"')
app = rep(app, 'const l=LESSONS[LIDX("load-balancing")]', 'const l=LESSONS[LIDX(APP.hero)]')
app = rep(app, '},4200);', '},APP.heroMs);')
app = rep(app, '<div class="sx-legend">${legendHTML(l.legend)}</div>', '<div class="sx-legend">${E.legendHTML?E.legendHTML(l,L):""}</div>')
app = app.replace(" lab:'<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"3\" width=\"16\" height=\"6\" rx=\"1.5\"/><rect x=\"4\" y=\"11\" width=\"16\" height=\"6\" rx=\"1.5\"/><path d=\"M7.5 6h.01M7.5 14h.01M8 21h8M12 17v4\"/></svg>',",
                  " lab:TX.app.labIcon,")
assert 'lab:TX.app.labIcon' in app
i, j = seg(app, '/* ---------- lab ---------- */', '/* ---------- glossary & about ---------- */')
app = app[:i] + '''/* ---------- lab ---------- */
function renderLab(){
 $("#v-lab").innerHTML=`<div class="wrap"><div class="eyebrow">${t("lab")}</div><h1 class="page-h">${t("lab_h")}</h1><p class="muted page-p">${t("lab_p")}</p><div id="labBox"></div></div>`;
 SCN=E.lab($("#labBox"),{t,L,lang,store,md,esc,ic,seed:TX.seed,chips:TX.chips||[],data:TX.labData});
}

''' + app[j:]
# the hero card caption shows the step heading; engines that need more time per step set heroMs

# ---------- main script ----------
sx = open(KIT + '/sx_sys.js', encoding='utf-8').read()
eng = open(KIT + '/' + P['engine'], encoding='utf-8').read()
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
main = '\nwindow.SD=' + J(SD) + ';\n' + sx + '\n' + eng + '\nwindow.SYS=' + J(TX) + ';\n' + app
i = src.index('<script>\nwindow.SD=')
j = src.index('</script>', i)
s = src[:i] + '<script>' + main.replace('</script', '<\\/script').replace('</body', '<\\/body').replace('<!--', '<\\!--') + src[j:]

# ---------- head ----------
title, desc = P['title'], P['desc']
s = rep(s, '<title>Sys.Micro · System design in step-by-step animated lessons</title>', '<title>%s</title>' % title)
s = rep(s, '<meta property="og:title" content="Sys.Micro · System design in step-by-step animated lessons">', '<meta property="og:title" content="%s">' % title)
olddesc = 'Free system design micro-lessons: every idea is an animated diagram you step through. Load balancing, caching, sharding, replication, consensus, queues, reliability and complete system designs.'
s = s.replace(olddesc, desc)
s = s.replace('https://app.microlearn.website/sys/', 'https://app.microlearn.website/%s/' % P['id']).replace('https://www.microlearn.website/sys/', 'https://www.microlearn.website/%s/' % P['id']).replace('https://www.microlearn.website/og/sys.jpg', 'https://www.microlearn.website/og/%s.jpg' % P['id'])
s = rep(s, '<meta name="theme-color" content="#2F45C9">', '<meta name="theme-color" content="%s">' % P['accent'][0])
s = rep(s, "fill='%232F45C9'/%3E%3Ctext x='16' y='22' font-family='Arial' font-weight='700' font-size='15' text-anchor='middle' fill='white'%3ESy%3C/text%3E",
        "fill='%23" + P['accent'][0][1:] + "'/%3E%3Ctext x='16' y='22' font-family='Arial' font-weight='700' font-size='15' text-anchor='middle' fill='white'%3E" + P['sym'] + "%3C/text%3E")
# JSON-LD
i = s.index('<script type="application/ld+json">') + len('<script type="application/ld+json">'); j = s.index('</script>', i)
ld = json.loads(s[i:j]); c = ld['@graph'][0]
c.update({'@id': 'https://www.microlearn.website/%s/#course' % P['id'], 'name': P['name'], 'description': desc, 'url': 'https://www.microlearn.website/%s/' % P['id'],
          'image': 'https://www.microlearn.website/og/%s.jpg' % P['id'], 'about': P['about_subject'], 'teaches': [m['title'][0] for m in C.MODS]})
ld['@graph'][1]['itemListElement'][1].update({'name': P['name'], 'item': 'https://www.microlearn.website/%s/' % P['id']})
s = s[:i] + json.dumps(ld, ensure_ascii=False) + s[j:]
# accent + engine CSS (appended to the platform style block)
css = '\n/* %s */\n:root{--accent:%s;--accent-ink:#FFFFFF;--accent-soft:%s}\n:root[data-theme="dark"]{--accent:%s;--accent-ink:%s;--accent-soft:%s}\n' % (P['name'], P['accent'][0], P['accent'][1], P['accent'][2], P['accent'][3], P['accent'][4])
css += '.sx-mets:empty{display:none}\n.sx-svg.en-stage{display:flex;flex-direction:column}\n' + open(KIT + '/' + P['css'], encoding='utf-8').read()
s = rep(s, '/* Sys.Micro: animated diagram (engine) inside the .Micro shell */\n:root{--accent:#2F45C9;--accent-ink:#FFFFFF;--accent-soft:#E3E7FB;--lv-adv:#B8362A}\n:root[data-theme="dark"]{--accent:#8EA2FF;--accent-ink:#0B1033;--accent-soft:#1E2547;--lv-adv:#FF7D6E}', css)
# brand
s = rep(s, '<a class="brand" href="#/home" aria-label="Sys.Micro"><span class="tile"><small>18</small>Sy</span><b>Sys<i>.Micro</i></b></a>',
        '<a class="brand" href="#/home" aria-label="%s"><span class="tile"><small>%d</small>%s</span><b>%s<i>.Micro</i></b></a>' % (P['name'], P['n'], P['sym'], P['short']))
# navigation script: self + maps
s = rep(s, '<script data-micro-nav data-self="/sys/">', '<script data-micro-nav data-self="/%s/">' % P['id'])
s = rep(s, 'var SELF = "/sys/"', 'var SELF = "/%s/"' % P['id'])
NEW = ['term', 'ml', 'algo']  # mapas do micronav: completados depois por tools/update_family.py
if 'algo: "algo"' not in s: s = rep(s, 'music: "music", sys: "sys" };', 'music: "music", sys: "sys", ' + ', '.join('%s: "%s"' % (x, x) for x in NEW) + ' };')
if '"Algo.Micro.html"' not in s: s = rep(s, '"Music.Micro.html": "music", "Sys.Micro.html": "sys" };', '"Music.Micro.html": "music", "Sys.Micro.html": "sys", "Term.Micro.html": "term", "ML.Micro.html": "ml", "Algo.Micro.html": "algo" };')
# Nano: one question per lesson (first quiz question), 20 questions
nano = {'id': P['id'], 'link': True, 'q': []}
for mi, l in LESSONS:
    q = l['qz'][0]
    tri = lambda v: {'en': v[0], 'pt': v[1], 'es': v[2]}
    nano['q'].append({'l': l['id'], 't': tri(l['title']), 'q': tri(q[0]), 'o': [tri(o) for o in q[1]], 'a': q[2], 'x': tri(q[3])})
assert len(nano['q']) == 20, len(nano['q'])
i = s.index('window.__MICRO_NANO=') + len('window.__MICRO_NANO='); d, e = json.JSONDecoder().raw_decode(s, i)
s = s[:i] + json.dumps(nano, ensure_ascii=False) + s[e:]
# certificate module is injected later by tools/add_microcert.py
s = re.sub(r'<script data-micro-cert>\n.*?</script>\n', '', s, count=1, flags=re.S)
assert 'data-micro-cert' not in s
os.makedirs(APPDIR + '/' + P['id'], exist_ok=True)
open(APPDIR + '/%s/index.html' % P['id'], 'w', encoding='utf-8').write(s)
# data for the certified-exam bank
json.dump({'mods': [{'title': m['title'], 'lessons': [{'id': l['id'], 'title': l['title'], 'qz': [{'q': q[0], 'o': q[1], 'a': q[2], 'w': q[3]} for q in l['qz']]} for l in m['lessons']]} for m in C.MODS]},
          open('/home/claude/cert7/%s.json' % P['id'], 'w'), ensure_ascii=False)
print(P['id'], len(s), 'bytes', len(LESSONS), 'lessons')
