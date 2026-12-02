#!/usr/bin/env python3
"""Acrescenta uma categoria nova da família .Micro (cores e nomes) em todos os lugares que listam categorias:
painel (index.html), portal (portal/index.html), modelo e gerador da landing (tools/landing.tpl.html, tools/build_landing.py)
e o rodapé de todas as plataformas (CATS do data-micro-foot). Idempotente.
Uso: python3 tools/add_category.py   (a categoria está definida em NEW abaixo)"""
import glob, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NEW = {'id': 'work', 'light': '#0F766E', 'dark': '#5EEAD4',
       'name': {'en': 'Work & career', 'pt': 'Trabalho e carreira', 'es': 'Trabajo y carrera'},
       'desc': {'en': 'Résumés, interviews, negotiation and habits that help you get the job and grow in it.',
                'pt': 'Currículo, entrevistas, negociação e hábitos que ajudam a conquistar a vaga e crescer nela.',
                'es': 'Currículum, entrevistas, negociación y hábitos que ayudan a conseguir el puesto y crecer en él.'}}
ID, LC, DC = NEW['id'], NEW['light'], NEW['dark']
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
done = []

# painel
p = 'index.html'; s = open(p, encoding='utf-8').read(); o = s
if '--c-%s:' % ID not in s:
    s = s.replace('--c-play:#7048E8;', '--c-play:#7048E8;--c-%s:%s;' % (ID, LC), 1)
    s = re.sub(r'(\[data-theme=dark\]\{[^}]*--c-play:#[0-9A-Fa-f]{6};)', lambda m: m.group(1) + '--c-%s:%s;' % (ID, DC), s, count=1)
if '"id":"%s"' % ID not in s[s.index('var CATS ='):s.index('];', s.index('var CATS ='))]:
    k = s.index('];', s.index('var CATS ='))
    s = s[:k] + ',' + J({'id': ID, 'name': NEW['name']}) + s[k:]
if s != o: open(p, 'w', encoding='utf-8').write(s); done.append(p)

# portal
p = 'portal/index.html'; s = open(p, encoding='utf-8').read(); o = s
if '--k-%s:' % ID not in s:
    n = [0]
    def addk(m):
        n[0] += 1; return m.group(0) + ' --k-%s:%s;' % (ID, LC if n[0] == 1 else DC)
    s = re.sub(r'--k-play:#[0-9A-Fa-f]{6};', addk, s)
if '.ptable[data-cat="%s"]' % ID not in s:
    s = s.replace('.ptable[data-cat="play"] .tile:not(.cat-play){opacity:.22}', '.ptable[data-cat="play"] .tile:not(.cat-play),.ptable[data-cat="%s"] .tile:not(.cat-%s){opacity:.22}' % (ID, ID), 1)
if '{id:"%s", ids:' % ID not in s:
    i = s.index('{id:"play", ids:'); k = s.index('\n];', i)
    ent = '{id:"%s", ids:[], name:%s,\n  desc:%s}' % (ID, re.sub(r'"(\w+)":', r'\1:', J(NEW['name'])), re.sub(r'"(\w+)":', r'\1:', J(NEW['desc'])))
    s = s[:k] + ',\n ' + ent + s[k:]
if s != o: open(p, 'w', encoding='utf-8').write(s); done.append(p)

# landing
p = 'tools/landing.tpl.html'; s = open(p, encoding='utf-8').read(); o = s
if '--%s:' % ID not in s:
    s = s.replace('--play:#7048E8;', '--play:#7048E8; --%s:%s;' % (ID, LC), 1).replace('--play:#B197FC;', '--play:#B197FC; --%s:%s;' % (ID, DC), 1)
s = s.replace('var CAT=["code","data","sci","tech","play"];', 'var CAT=["code","data","sci","tech","play","%s"];' % ID)
if s != o: open(p, 'w', encoding='utf-8').write(s); done.append(p)
p = 'tools/build_landing.py'; s = open(p, encoding='utf-8').read(); o = s
s = s.replace("'play': 'play'}", "'play': 'play', '%s': '%s'}" % (ID, ID))
for lang in ('en', 'pt', 'es'):
    lab = {'en': "'cat_play': 'Games & music',", 'pt': "'cat_play': 'Jogos e música',", 'es': "'cat_play': 'Juegos y música',"}[lang]
    new = lab + " 'cat_%s': '%s'," % (ID, NEW['name'][lang])
    if new not in s: s = s.replace(lab, new, 1)
if s != o: open(p, 'w', encoding='utf-8').write(s); done.append(p)

# rodapé de todas as plataformas
for f in sorted(glob.glob('*/index.html')):
    s = open(f, encoding='utf-8').read()
    if 'data-micro-foot' not in s or '["%s", "' % ID in s: continue
    a = re.search(r'\["games", "#7048E8", "#B197FC", \{[^}]*\}, \[[^\]]*\]\]', s)
    if not a: continue
    ent = '["%s", "%s", "%s", %s, []]' % (ID, LC, DC, json.dumps(NEW['name'], ensure_ascii=False).replace('":', '":').replace('{"', '{ ').replace('", "', '", ').replace('"}', '" }').replace('{ en', '{ en'))
    ent = '["%s", "%s", "%s", { en: "%s", pt: "%s", es: "%s" }, []]' % (ID, LC, DC, NEW['name']['en'], NEW['name']['pt'], NEW['name']['es'])
    s = s[:a.end()] + ',\n    ' + ent + s[a.end():]
    open(f, 'w', encoding='utf-8').write(s); done.append(f)
print(len(done), 'arquivos:', ', '.join(done[:6]) + (' …' if len(done) > 6 else ''))
