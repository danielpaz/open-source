# Limpa o texto extraído das lições (tools/learn_scrape.py) e grava tools/learn_data.json,
# usado por tools/build_learn.py para gerar as páginas indexáveis em /learn/.
#   python3 tools/learn_clean.py raw1.json [raw2.json ...]
import json, re, sys, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ['en', 'pt', 'es']
raw = {}
def filled(d): return sum(1 for x in d.get('lessons', {}).values() if x)
for f in sys.argv[1:]:
    for k, v in json.load(open(f, encoding='utf-8')).items():
        for lg, d in v.items():
            cur = raw.setdefault(k, {}).setdefault(lg, {})
            if filled(d) >= filled(cur): cur['lessons'] = d.get('lessons', {}); cur['cert'] = d.get('cert') or cur.get('cert')
            if d.get('meta'): cur['meta'] = d['meta']
            cur.setdefault('cert', d.get('cert'))

def lines(t):
    return [re.sub(r'\s+', ' ', x).strip() for x in t.split('\n') if x.strip()]

def keep(x):
    if x.endswith('?') and len(x) >= 15: return True
    if len(x) < 40 or len(x.split()) < 7: return False
    if re.match(r'^[\d\s.,:;=+\-*/()%°×→←<>|]+$', x): return False
    if re.search(r'(Ctrl\+|←→|↑ |Tab |Microlearn|MicroLearn|\.Micro is an|independent educational|independiente|independente|©)', x): return False
    return True

out = {}
for p, byl in sorted(raw.items()):
    c = byl['en'].get('cert') or {}
    order = [l['id'] for l in (c.get('lessons') or [])]
    titles = {l['id']: l['t'] for l in (c.get('lessons') or [])}
    if not order: continue
    meta_t = byl['en'].get('meta', {}).get('title', p)
    course = {'id': p, 'name': meta_t.split(' · ')[0].split(' — ')[0].strip() or p,
              'tagline_en': (meta_t.split(' · ', 1)[1] if ' · ' in meta_t else ''),
              'desc_en': byl['en'].get('meta', {}).get('desc', ''),
              'hash': bool(c.get('link')), 'intro': {}, 'lessons': []}
    for lg in LANGS:
        home = lines(byl.get(lg, {}).get('meta', {}).get('home', ''))
        course['intro'][lg] = next((x for x in home if len(x) >= 70 and keep(x)), '')
    # linhas repetidas em muitas lições = interface (menus, botões, rodapé)
    rep = {}
    for lg in LANGS:
        les = byl.get(lg, {}).get('lessons', {})
        cnt = collections.Counter()
        for t in les.values():
            cnt.update(set(lines(t)))
        n = max(1, sum(1 for t in les.values() if t))
        rep[lg] = {x for x, k in cnt.items() if k >= max(3, 0.3 * n)}
    for lid in order:
        L = {'id': lid, 'title': {}, 'body': {}}
        for lg in LANGS:
            t = titles[lid]
            L['title'][lg] = (t.get(lg) or t.get('en')) if isinstance(t, dict) else t
            txt = byl.get(lg, {}).get('lessons', {}).get(lid, '')
            body, seen = [], set()
            for x in lines(txt):
                if x in rep[lg] or x in seen or x == L['title'][lg] or not keep(x): continue
                seen.add(x); body.append(x)
                if len(body) >= 12 or sum(map(len, body)) > 1800: break
            L['body'][lg] = body
        course['lessons'].append(L)
    out[p] = course
    print(p, len(course['lessons']), 'com texto:', sum(1 for L in course['lessons'] if len(L['body']['en']) >= 2))
json.dump(out, open(os.path.join(ROOT, 'tools', 'learn_data.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
