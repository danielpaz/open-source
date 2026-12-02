# Gera as páginas estáticas e indexáveis de /learn/ (uma por lição, por curso e por idioma) a partir de
# tools/learn_data.json, e acrescenta as URLs ao sitemap.xml. Idempotente.
#   python3 tools/build_learn.py
# Estrutura: /learn/<en|pt|es>/ (todos os cursos) · /learn/<lg>/<curso>/ (programa) · /learn/<lg>/<curso>/<lição>/
# O botão "Começar" abre a lição interativa no curso (/<curso>/#/lesson/<id>) no idioma da página.
import json, os, re, shutil, html, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://app.microlearn.website'
D = json.load(open(os.path.join(ROOT, 'tools', 'learn_data.json'), encoding='utf-8'))
LANGS = ['en', 'pt', 'es']
HL = {'en': 'en', 'pt': 'pt-BR', 'es': 'es'}
OG = {'en': 'en_US', 'pt': 'pt_BR', 'es': 'es_ES'}
E = html.escape

SUBJ = {  # assunto de cada curso, para títulos e buscas
 'agile': ('Agile', 'métodos ágeis', 'métodos ágiles'), 'ai': ('generative AI', 'IA generativa', 'IA generativa'),
 'ai2': ('MIT App Inventor', 'MIT App Inventor', 'MIT App Inventor'), 'algo': ('algorithms', 'algoritmos', 'algoritmos'),
 'api': ('REST APIs', 'APIs REST', 'APIs REST'), 'astro': ('astronomy', 'astronomia', 'astronomía'),
 'career': ('career skills', 'carreira', 'carrera'), 'check': ('draughts', 'damas', 'damas'),
 'chem': ('chemistry', 'química', 'química'), 'chess': ('chess', 'xadrez', 'ajedrez'),
 'cipher': ('cryptography', 'criptografia', 'criptografía'), 'circuit': ('digital circuits', 'circuitos digitais', 'circuitos digitales'),
 'ds': ('data science', 'ciência de dados', 'ciencia de datos'), 'fin': ('personal finance', 'finanças pessoais', 'finanzas personales'),
 'gdev': ('game design', 'game design', 'diseño de juegos'), 'git': ('Git', 'Git', 'Git'), 'go': ('Go (baduk)', 'Go (baduk)', 'Go (baduk)'),
 'math': ('maths', 'matemática', 'matemáticas'), 'mcu': ('electronics and Arduino', 'eletrônica e Arduino', 'electrónica y Arduino'),
 'ml': ('machine learning', 'machine learning', 'machine learning'), 'music': ('music theory', 'teoria musical', 'teoría musical'),
 'ops': ('DevOps', 'DevOps', 'DevOps'), 'phys': ('physics', 'física', 'física'), 'py': ('Python', 'Python', 'Python'),
 'sec': ('cybersecurity', 'cibersegurança', 'ciberseguridad'), 'sql': ('SQL', 'SQL', 'SQL'), 'stats': ('statistics', 'estatística', 'estadística'),
 'sys': ('system design', 'system design', 'diseño de sistemas'), 'term': ('the Linux terminal', 'terminal Linux', 'terminal de Linux'),
 'web': ('HTML, CSS and JavaScript', 'HTML, CSS e JavaScript', 'HTML, CSS y JavaScript'),
}
T = {
 'en': dict(lesson='{s} lesson', free='free', hub_t='Free interactive lessons · Microlearn', hub_h='Free interactive micro-lessons',
            hub_d='Short, hands-on lessons in {n} subjects, from Python, SQL and Git to physics, chess and music theory. Every lesson runs in your browser with a real tool. Free.',
            course_t='{s}: {n} free interactive lessons · {c}', course_h='Learn {s}: {n} free interactive lessons',
            start='Start this lesson — free', open_course='Open the course', all='All lessons', allc='All subjects', check='Check yourself',
            prev='Previous', next='Next', part='Lesson {i} of {n} · {c}', cta_p='Do it in the browser: a real {s} tool, a short mission and instant feedback. No install.',
            lessons_of='Lessons', crumbs='Lessons', foot='Microlearn — learning in micro doses', home='Microlearn', lang='Language', cert='Optional certificate at the end of the course.'),
 'pt': dict(lesson='aula de {s}', free='grátis', hub_t='Aulas interativas grátis · Microlearn', hub_h='Microaulas interativas grátis',
            hub_d='Aulas curtas e práticas em {n} assuntos, de Python, SQL e Git a física, xadrez e teoria musical. Cada aula roda no navegador com uma ferramenta de verdade. Grátis.',
            course_t='{S}: {n} aulas interativas grátis · {c}', course_h='Aprenda {s}: {n} aulas interativas grátis',
            start='Começar esta aula — grátis', open_course='Abrir o curso', all='Todas as aulas', allc='Todos os assuntos', check='Teste você mesmo',
            prev='Anterior', next='Próxima', part='Aula {i} de {n} · {c}', cta_p='Pratique no navegador: uma ferramenta real de {s}, uma missão curta e correção na hora. Sem instalar nada.',
            lessons_of='Aulas', crumbs='Aulas', foot='Microlearn — aprender em microdoses', home='Microlearn', lang='Idioma', cert='Certificado opcional ao final do curso.'),
 'es': dict(lesson='clase de {s}', free='gratis', hub_t='Clases interactivas gratis · Microlearn', hub_h='Microclases interactivas gratis',
            hub_d='Clases cortas y prácticas en {n} temas, de Python, SQL y Git a física, ajedrez y teoría musical. Cada clase funciona en el navegador con una herramienta real. Gratis.',
            course_t='{S}: {n} clases interactivas gratis · {c}', course_h='Aprende {s}: {n} clases interactivas gratis',
            start='Empezar esta clase — gratis', open_course='Abrir el curso', all='Todas las clases', allc='Todos los temas', check='Ponte a prueba',
            prev='Anterior', next='Siguiente', part='Clase {i} de {n} · {c}', cta_p='Practica en el navegador: una herramienta real de {s}, una misión corta y corrección al instante. Sin instalar nada.',
            lessons_of='Clases', crumbs='Clases', foot='Microlearn — aprender en microdosis', home='Microlearn', lang='Idioma', cert='Certificado opcional al final del curso.'),
}
LNAME = {'en': 'English', 'pt': 'Português', 'es': 'Español'}

GA = open(os.path.join(ROOT, 'git', 'index.html'), encoding='utf-8').read()
GA = re.search(r'<script data-micro-ga>.*?</script>', GA, re.S).group(0)

CSS = """:root{--bg:#f7f7f5;--card:#fff;--ink:#16171d;--mut:#5d606b;--line:#e3e3df;--acc:#2B44E0;color-scheme:light}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--acc)}.w{max-width:760px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:var(--card)}header .w{display:flex;align-items:center;gap:14px;height:56px}
.b{font-weight:800;color:var(--ink);text-decoration:none;margin-right:auto}.lg a{margin-left:10px;font-size:.9rem}.lg a[aria-current]{font-weight:700;color:var(--ink);text-decoration:none}
nav.cr{font-size:.88rem;color:var(--mut);margin:22px 0 6px}nav.cr a{color:var(--mut)}
h1{font-size:1.9rem;line-height:1.2;margin:.2em 0 .3em}.k{color:var(--mut);font-size:.95rem;margin:0 0 18px}
.cta{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:24px 0}
.cta a.go{display:inline-block;background:var(--acc);color:#fff;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px;margin-top:6px}
.cta p{margin:0 0 8px;color:var(--mut)}.q{background:var(--card);border-left:4px solid var(--acc);padding:12px 16px;border-radius:8px}.q b{display:block}
.pn{display:flex;justify-content:space-between;gap:12px;margin:26px 0;flex-wrap:wrap}
ol.ls{padding-left:1.3em}ol.ls li{margin:6px 0}ol.ls small{display:block;color:var(--mut)}
ul.cs{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
ul.cs li{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px}ul.cs a{font-weight:700;text-decoration:none}ul.cs small{display:block;color:var(--mut)}
footer{border-top:1px solid var(--line);margin-top:40px;padding:22px 0;color:var(--mut);font-size:.9rem}"""

GO_JS = """<script>document.addEventListener('click',function(e){var a=e.target.closest('a[data-lang]');if(!a)return;try{var k='microlearn.prefs',p=JSON.parse(localStorage.getItem(k)||'{}');p.lang=a.getAttribute('data-lang');p.t=Date.now();localStorage.setItem(k,JSON.stringify(p))}catch(_){}});</script>"""

def subj(c, lg): return SUBJ.get(c, (c, c, c))[LANGS.index(lg)]
def cap(s): return s[:1].upper() + s[1:]
def url(lg, *parts): return '/learn/%s/' % lg + ''.join(p + '/' for p in parts)
def rel(frm, to):  # link relativo entre duas URLs que terminam em / (o #… do destino é mantido)
    to, h = (to.split('#', 1) + [''])[:2]
    if h: return rel(frm, to) + '#' + h
    a, b = [x for x in frm.split('/') if x], [x for x in to.split('/') if x]
    return '../' * len(a) + '/'.join(b) + ('/' if b else '')

def clip(s, n=155):
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= n else s[:n - 1].rsplit(' ', 1)[0] + '…'

def page(lg, path, title, desc, body, ld, alts, img='portal'):
    hl = ''.join('<link rel="alternate" hreflang="%s" href="%s%s">' % (HL[l], BASE, alts[l]) for l in LANGS) + '<link rel="alternate" hreflang="x-default" href="%s%s">' % (BASE, alts['en'])
    langs = ''.join('<a href="%s" hreflang="%s"%s>%s</a>' % (rel(path, alts[l]), HL[l], ' aria-current="page"' if l == lg else '', l.upper()) for l in LANGS)
    return ('<!doctype html>\n<html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s%s">%s\n'
            '<meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s%s"><meta property="og:site_name" content="Microlearn"><meta property="og:locale" content="%s"><meta property="og:image" content="%s/og/%s.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">\n'
            '<link rel="icon" href="/favicon.ico"><style>%s</style>\n<script type="application/ld+json">%s</script>\n%s\n</head><body>\n'
            '<header><div class="w"><a class="b" href="%s">Microlearn</a><span class="lg" aria-label="%s">%s</span></div></header>\n'
            '<main class="w">%s</main>\n<footer><div class="w">%s · <a href="%s">%s</a></div></footer>\n%s\n</body></html>\n') % (
        HL[lg], E(title), E(desc, True), BASE, path, hl, E(title), E(desc, True), BASE, path, OG[lg], BASE, img, CSS,
        json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'), GA, rel(path, url(lg)), T[lg]['lang'], langs, body,
        T[lg]['foot'], rel(path, url(lg)), T[lg]['allc'], GO_JS)

def render_body(lines):
    out, i = [], 0
    while i < len(lines):
        x = lines[i]
        if x.endswith('?'):
            opts = []
            j = i + 1
            while j < len(lines) and len(opts) < 4 and len(lines[j]) <= 110 and not lines[j].endswith(('.', '?', ':')):
                opts.append(lines[j]); j += 1
            if len(opts) >= 2:
                out.append('<div class="q"><b>\x00CHECK\x00</b><p>%s</p><ul>%s</ul></div>' % (E(x), ''.join('<li>%s</li>' % E(o) for o in opts)))
                i = j; continue
            out.append('<div class="q"><b>\x00CHECK\x00</b><p>%s</p></div>' % E(x)); i += 1; continue
        out.append('<p>%s</p>' % E(x)); i += 1
    return '\n'.join(out)

def write(path, s):
    f = os.path.join(ROOT, path.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf-8').write(s)

shutil.rmtree(os.path.join(ROOT, 'learn'), ignore_errors=True)
urls = []
courses = sorted(D.values(), key=lambda c: c['name'].lower())
for lg in LANGS:
    t = T[lg]
    # hub
    path = url(lg)
    items = ''.join('<li><a href="%s">%s</a><small>%s · %d %s</small></li>' % (rel(path, url(lg, c['id'])), E(cap(subj(c['id'], lg))), E(c['name']), len(c['lessons']), t['lessons_of'].lower()) for c in courses)
    body = '<h1>%s</h1><p class="k">%s</p><ul class="cs">%s</ul>' % (t['hub_h'], E(t['hub_d'].format(n=len(courses))), items)
    ld = {'@context': 'https://schema.org', '@type': 'ItemList', 'name': t['hub_h'], 'itemListElement': [
        {'@type': 'ListItem', 'position': k + 1, 'url': BASE + url(lg, c['id']), 'name': c['name']} for k, c in enumerate(courses)]}
    write(path, page(lg, path, t['hub_t'], t['hub_d'].format(n=len(courses)), body, ld, {l: url(l) for l in LANGS})); urls.append(path)
    for c in courses:
        cid, n, s = c['id'], len(c['lessons']), subj(c['id'], lg)
        # programa do curso
        path = url(lg, cid)
        has = sum(1 for L in c['lessons'] if len(L['body']['en']) >= 2) >= len(c['lessons']) // 2  # só gera páginas de lição com texto de verdade
        c['pages'] = has
        lis = ''.join(('<li><a href="%s">%s</a>%s</li>' if has else '<li>%s%s%s</li>') % (rel(path, url(lg, cid, L['id'])) if has else '', E(L['title'][lg]),
                      '<small>%s</small>' % E(clip(L['body'][lg][0], 140)) if L['body'][lg] else '') for L in c['lessons'])
        intro = c['intro'][lg] or (c['desc_en'] if lg == 'en' else '')
        desc = clip(intro or t['cta_p'].format(s=s))
        body = ('<nav class="cr"><a href="%s">%s</a></nav><h1>%s</h1><p class="k">%s</p>'
                '<div class="cta"><p>%s %s</p><a class="go" data-lang="%s" href="%s">%s</a></div><h2>%s</h2><ol class="ls">%s</ol>') % (
            rel(path, url(lg)), t['crumbs'], E(t['course_h'].format(s=s, n=n)), E(intro), E(t['cta_p'].format(s=s)), t['cert'], lg,
            rel(path, '/%s/' % cid), t['open_course'], t['lessons_of'], lis)
        ld = {'@context': 'https://schema.org', '@type': 'Course', 'name': '%s — %s' % (c['name'], cap(s)), 'description': desc,
              'url': BASE + path, 'inLanguage': HL[lg], 'isAccessibleForFree': True,
              'provider': {'@type': 'Organization', 'name': 'Microlearn', 'url': 'https://www.microlearn.website/'},
              'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'online', 'courseWorkload': 'PT%dM' % (n * 5)},
              'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'USD', 'category': 'Free'},
              'syllabusSections': [{'@type': 'Syllabus', 'name': L['title'][lg]} for L in c['lessons']]}
        write(path, page(lg, path, t['course_t'].format(S=cap(s), s=s, n=n, c=c['name']), desc, body, ld, {l: url(l, cid) for l in LANGS}, cid)); urls.append(path)
        # lições
        for k, L in enumerate(c['lessons'] if has else []):
            path = url(lg, cid, L['id'])
            go = '/%s/' % cid + ('#/lesson/%s' % L['id'] if c['hash'] else '')
            lines = L['body'][lg] or ([c['intro'][lg]] if c['intro'][lg] else [])
            desc = clip(' '.join(x for x in lines if not x.endswith('?'))[:300] or '%s — %s' % (L['title'][lg], t['cta_p'].format(s=s)))
            title = '%s — %s %s | %s' % (L['title'][lg], t['lesson'].format(s=s), t['free'], c['name'])
            body_html = render_body(lines).replace('\x00CHECK\x00', t['check'])
            pn = '<div class="pn"><span>%s</span><span>%s</span></div>' % (
                '<a href="%s">← %s</a>' % (rel(path, url(lg, cid, c['lessons'][k - 1]['id'])), E(c['lessons'][k - 1]['title'][lg])) if k else '',
                '<a href="%s">%s →</a>' % (rel(path, url(lg, cid, c['lessons'][k + 1]['id'])), E(c['lessons'][k + 1]['title'][lg])) if k + 1 < n else '')
            body = ('<nav class="cr"><a href="%s">%s</a> › <a href="%s">%s</a></nav><h1>%s</h1><p class="k">%s</p>%s'
                    '<div class="cta"><p>%s</p><a class="go" data-lang="%s" href="%s">%s</a></div>%s<p><a href="%s">%s · %s</a></p>') % (
                rel(path, url(lg)), t['crumbs'], rel(path, url(lg, cid)), E(cap(s)), E(L['title'][lg]),
                E(t['part'].format(i=k + 1, n=n, c=c['name'])), body_html, E(t['cta_p'].format(s=s)), lg, rel(path, go), t['start'], pn,
                rel(path, url(lg, cid)), t['all'], E(c['name']))
            ld = [{'@context': 'https://schema.org', '@type': 'LearningResource', 'name': L['title'][lg], 'description': desc,
                   'url': BASE + path, 'inLanguage': HL[lg], 'isAccessibleForFree': True, 'learningResourceType': 'interactive lesson',
                   'educationalUse': 'practice', 'timeRequired': 'PT5M',
                   'isPartOf': {'@type': 'Course', 'name': c['name'], 'url': BASE + url(lg, cid)},
                   'provider': {'@type': 'Organization', 'name': 'Microlearn', 'url': 'https://www.microlearn.website/'}},
                  {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
                      {'@type': 'ListItem', 'position': 1, 'name': t['crumbs'], 'item': BASE + url(lg)},
                      {'@type': 'ListItem', 'position': 2, 'name': cap(s), 'item': BASE + url(lg, cid)},
                      {'@type': 'ListItem', 'position': 3, 'name': L['title'][lg], 'item': BASE + path}]}]
            write(path, page(lg, path, title, desc, body, ld, {l: url(l, cid, L['id']) for l in LANGS}, cid)); urls.append(path)

# /learn/ → hub em inglês
write('/learn/', '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Microlearn lessons</title><link rel="canonical" href="%s/learn/en/">'
      '<meta http-equiv="refresh" content="0; url=en/"><meta name="robots" content="noindex"></head><body><p><a href="en/">Microlearn lessons</a></p>\n</body></html>\n' % BASE)

# sitemap: tira as URLs antigas de /learn/ e acrescenta as novas
sm = os.path.join(ROOT, 'sitemap.xml')
s = open(sm, encoding='utf-8').read()
s = re.sub(r'\s*<url><loc>%s/learn/[^<]*</loc>.*?</url>' % re.escape(BASE), '', s, flags=re.S)
today = datetime.date.today().isoformat()
add = ''.join('\n  <url><loc>%s%s</loc><lastmod>%s</lastmod></url>' % (BASE, u, today) for u in urls)
s = s.replace('\n</urlset>', add + '\n</urlset>')
open(sm, 'w', encoding='utf-8').write(s)
print('páginas:', len(urls), '· cursos:', len(courses))
