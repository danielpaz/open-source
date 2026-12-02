#!/usr/bin/env python3
"""Presença do Microlearn para buscadores e IAs. Idempotente.
- JSON-LD (Organization + WebSite + ItemList dos cursos) na landing (home/) e no portal (portal/), entre marcadores
  <!--micro-ld--> ... <!--/micro-ld-->; a landing também ganha o H1 em inglês já no HTML (o JS troca pelo idioma).
- /llms.txt: resumo do Microlearn e de cada curso, com links, para buscadores de IA.
Uso: python3 tools/build_presence.py   (rodar depois de build_landing.py / build_learn.py)"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'https://app.microlearn.website'
MARKET = 'https://workspace.google.com/marketplace/app/microlearn/591496138393'
D = json.load(open(os.path.join(ROOT, 'tools', 'learn_data.json'), encoding='utf-8'))
SUBJ = {}
for line in open(os.path.join(ROOT, 'tools', 'build_learn.py'), encoding='utf-8').read().split('SUBJ = {', 1)[1].split('\n}', 1)[0].split('),'):
    m = re.search(r"'(\w+)': \('([^']*)'", line)
    if m: SUBJ[m.group(1)] = m.group(2)
courses = sorted(D.values(), key=lambda c: c['name'].lower())
n = len(courses)
desc_en = '%d free, hands-on micro-courses with real tools in the browser: programming, data, AI, science, electronics, games and music. 3-minute lessons in English, Portuguese and Spanish.' % n

org = {'@type': 'EducationalOrganization', '@id': APP + '/#org', 'name': 'Microlearn',
       'alternateName': ['microlearn.website', 'Microlearn micro-learning'], 'url': 'https://www.microlearn.website/',
       'logo': APP + '/logo.png', 'description': desc_en, 'sameAs': [MARKET, 'https://www.linkedin.com/company/microlearn-website/']}
site = {'@type': 'WebSite', '@id': APP + '/#website', 'name': 'Microlearn', 'url': APP + '/home/',
        'inLanguage': ['en', 'pt-BR', 'es'], 'publisher': {'@id': APP + '/#org'}, 'description': desc_en}
items = {'@type': 'ItemList', 'name': 'Microlearn courses', 'numberOfItems': n, 'itemListElement': [
    {'@type': 'ListItem', 'position': i + 1, 'item': {
        '@type': 'Course', 'name': '%s — %s' % (c['name'], SUBJ.get(c['id'], c['id'])), 'url': '%s/%s/' % (APP, c['id']),
        'description': (c['desc_en'] or c['intro']['en'] or 'Free interactive %s micro-lessons.' % SUBJ.get(c['id'], c['id']))[:300],
        'provider': {'@id': APP + '/#org'}, 'isAccessibleForFree': True, 'inLanguage': ['en', 'pt-BR', 'es'],
        'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'USD', 'category': 'Free'},
        'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'online', 'courseWorkload': 'PT%dM' % (len(c['lessons']) * 5)}}}
    for i, c in enumerate(courses)]}
LD = '<!--micro-ld--><script type="application/ld+json">%s</script><!--/micro-ld-->' % json.dumps(
    {'@context': 'https://schema.org', '@graph': [org, site, items]}, ensure_ascii=False).replace('</', '<\\/')

for page in ['home', 'portal']:
    f = os.path.join(ROOT, page, 'index.html')
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'<!--micro-ld-->.*?<!--/micro-ld-->\n?', '', s, flags=re.S)
    s = s.replace('</head>', LD + '\n</head>', 1)
    if page == 'home':
        s = s.replace('<h1 data-t="h1"></h1>', '<h1 data-t="h1">Learn something real in three minutes.</h1>', 1)
    open(f, 'w', encoding='utf-8').write(s)
    print(page, 'JSON-LD:', len(LD), 'bytes')

L = ['# Microlearn', '', '> %s Free; optional paid certificate (US$ 0.99) at the end of most courses. Also available as a Google Workspace Marketplace app.' % desc_en, '',
     'Microlearn (microlearn.website) is an independent educational project. Each lesson teaches one idea, then the learner practises it in a real tool running in the browser (SQLite, CPython, a Git engine, circuit and physics simulators, a chess engine and more), with instant feedback. Not affiliated with other products named "MicroLearn".', '',
     '## Main pages', '',
     '- [Home](%s/home/): what Microlearn is and how it works' % APP,
     '- [All courses and roadmap](%s/portal/)' % APP,
     '- [Lesson index (English)](%s/learn/en/), [Portuguese](%s/learn/pt/), [Spanish](%s/learn/es/): every lesson as a readable page' % (APP, APP, APP),
     '- [Google Workspace Marketplace listing](%s)' % MARKET, '', '## Courses', '']
for c in courses:
    d = (c['desc_en'] or c['intro']['en'] or '').strip()
    L.append('- [%s](%s/%s/) — %s, %d lessons. %s [Lessons](%s/learn/en/%s/)' % (c['name'], APP, c['id'], SUBJ.get(c['id'], c['id']), len(c['lessons']), d, APP, c['id']))
open(os.path.join(ROOT, 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('llms.txt', len(L), 'linhas')
