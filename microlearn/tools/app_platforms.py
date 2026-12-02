# Liga as plataformas novas (tools/platforms_extra.json, só as que já têm pasta) ao painel do app (index.html) e ao portal (portal/index.html).
# Idempotente. Uso: python3 tools/app_platforms.py <pasta com capturas <id>.webp 960x600>
import json, re, os, sys, base64
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/shots'
X = [x for x in json.load(open(os.path.join(ROOT, 'tools/platforms_extra.json'))) if os.path.isdir(os.path.join(ROOT, x['id']))]
J = lambda o: json.dumps(o, ensure_ascii=False)
js = lambda o: re.sub(r'"(\w+)": ', r'\1: ', J(o))
NCERT = len([d for d in os.listdir(ROOT) if os.path.isfile(os.path.join(ROOT, d, 'index.html')) and 'data-micro-cert' in open(os.path.join(ROOT, d, 'index.html'), encoding='utf-8').read()])

# ---------- painel do app ----------
p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf-8').read()
i = s.index('var P = [') + len('var P = '); P, e = json.JSONDecoder().raw_decode(s, i)
P = [q for q in P if q['id'] not in {x['id'] for x in X}] + [{'id': x['id'], 'n': x['n'], 'sym': x['sym'], 'name': x['name'], 'cat': x['cat'], 'site': False, 'subj': x['subj'], 'tag': x['tag']} for x in X]
s = s[:i] + J(P) + s[e:]
for x in X:
    if not re.search(r'\b%s: %d\b' % (x['id'], x['lessons']), s[s.index('var N = {'):s.index('};', s.index('var N = {'))]):
        s = s.replace('var N = {', 'var N = { %s: %d,' % (x['id'], x['lessons']), 1)
    m = re.search(r'\[("sql", "git"[^\]]*)\]\.forEach\(function \(p\) \{ LP\[p\]', s)
    if '"%s"' % x['id'] not in m.group(1): s = s[:m.end(1)] + ', "%s"' % x['id'] + s[m.end(1):]
s = re.sub(r'all \d+ courses', 'all %d courses' % NCERT, s).replace(' ', ' ')
s = re.sub(r'nos \d+ cursos', 'nos %d cursos' % NCERT, s); s = re.sub(r'en los \d+ cursos', 'en los %d cursos' % NCERT, s)
open(p, 'w', encoding='utf-8').write(s)

# ---------- portal ----------
p = os.path.join(ROOT, 'portal/index.html'); s = open(p, encoding='utf-8').read()
for x in X:
    if re.search(r'\{id: ?"%s"' % x['id'], s): continue
    j = s.index('\n];', s.index('const P = ['))
    ent = {'id': x['id'], 'n': x['n'], 'sym': x['sym'], 'name': x['name'], 'path': x['id'], 'live': True, 'short': x['short'], 'subj': x['subj'], 'tool': x['tool'],
           'tag': x['tag'], 'desc': x['desc'], 'topics': x['topics'], 'task': x['task']}
    s = s[:j] + ',\n ' + js(ent) + s[j:]
    m = re.search(r'\{id:"%s", ids:\[([^\]]*)\]' % x['cat'], s); s = s[:m.end(1)] + (',' if m.group(1).strip() else '') + '"%s"' % x['id'] + s[m.end(1):]
    n = [0]
    def addc(m):
        n[0] += 1; return m.group(0) + ' --c-%s:%s;' % (x['id'], x['color'][0 if n[0] == 1 else 1])
    s = re.sub(r'--c-py:#[0-9A-Fa-f]{6};', addc, s); assert n[0] == 3
    k = s.index('const Q = {') + len('const Q = {'); s = s[:k] + '\n %s:%s,' % (x['id'], js(x['q'])) + s[k:]
    k = s.index('{', s.index('const SHOT')) + 1
    s = s[:k] + '  %s:"data:image/webp;base64,%s",' % (x['id'], base64.b64encode(open(os.path.join(SHOTS, x['id'] + '.webp'), 'rb').read()).decode()) + s[k:]
    demo = os.path.join(ROOT, 'tools', 'portal_demo_%s.js' % x['id'])
    k = s.index('const D = {};') + len('const D = {};'); s = s[:k] + '\n' + open(demo).read() + s[k:]
    s = re.sub(r'microlearning in (\d+) subjects', lambda m: 'microlearning in %d subjects' % (int(m.group(1)) + 1), s)
    s = re.sub(r'· (\d+) (platforms|plataformas)"', lambda m: '· %d %s"' % (int(m.group(1)) + 1, m.group(2)), s)
# Nano: 20 por plataforma nova (ideia = subtítulo da lição)
k = s.index('const NANO = /*NANO*/') + len('const NANO = /*NANO*/'); nano, e = json.JSONDecoder().raw_decode(s, k)
for x in X:
    nano = [q for q in nano if q['p'] != x['id']]
    h = open(os.path.join(ROOT, x['id'], 'index.html'), encoding='utf-8').read()
    d, _ = json.JSONDecoder().raw_decode(h, h.index('window.__MICRO_NANO=') + len('window.__MICRO_NANO='))
    for q in d['q']:
        m = re.search(r'"id":\s*"%s",\s*"min".{0,400}?"sub":\s*' % re.escape(q['l']), h, re.S); sub, _ = json.JSONDecoder().raw_decode(h, m.end())
        nano.append({'p': x['id'], 'l': q['l'], 't': q['t'], 'i': {'en': sub[0], 'pt': sub[1], 'es': sub[2]}, 'q': q['q'], 'o': q['o'], 'a': q['a'], 'x': q['x']})
s = s[:k] + J(nano) + s[e:]
# roadmap: a plataforma sai do plano e o resumo "No ar hoje" acompanha
k = s.index('const RM = ') + len('const RM = '); RM, e = json.JSONDecoder().raw_decode(s, k)
RM['items'] = [it for it in RM['items'] if it['id'] not in {x['id'] for x in X}]
npl = len(re.findall(r'\{id: ?"\w+", ?n:', s[s.index('const P = ['):s.index('\n];', s.index('const P = ['))]))
RM['phases'][0]['sub'] = {'en': '%d platforms · %d Nanos · certificate in %d courses' % (npl, npl * 20, NCERT), 'pt': '%d plataformas · %d Nanos · certificado em %d cursos' % (npl, npl * 20, NCERT), 'es': '%d plataformas · %d Nanos · certificado en %d cursos' % (npl, npl * 20, NCERT)}
for m in RM['ms']:
    if m['ph'] == 'p0' and m['k'] == 'cert':
        for l, a, b in (('en', 'in ', ' courses'), ('pt', 'em ', ' cursos'), ('es', 'en ', ' cursos')): m['t'][l] = re.sub(r'\d+' + b, '%d%s' % (NCERT, b), m['t'][l])
s = s[:k] + J(RM) + s[e:]
open(p, 'w', encoding='utf-8').write(s)
print('ok:', [x['id'] for x in X], 'plataformas no portal:', npl, 'cursos certificados:', NCERT)
