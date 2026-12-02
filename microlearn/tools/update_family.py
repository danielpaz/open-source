"""Atualiza em todas as páginas do app e do Google Sites (gs/) a família .Micro: rodapé (faixa com as 20 plataformas do app, sem o Py, que só existe no Google Sites)
e mapas PAGE/FILE do micronav (rotas para sys, term, ml, algo). Uso: python3 tools/update_family.py"""
import glob, re, os, json
os.chdir('/home/claude/microlearn-app')
NEW = [('sys', '18', 'Sy', 'Sys'), ('term', '19', 'Tm', 'Term'), ('ml', '20', 'Ml', 'ML'), ('algo', '21', 'Al', 'Algo')]
# plataformas que só existem no app (sem página no Google Sites): entram só nas páginas do app
APPONLY = [x for x in [('web', '22', 'Wb', 'Web'), ('ops', '23', 'Op', 'Ops'), ('ai', '24', 'Ai', 'AI'), ('py', '17', 'Py', 'Py'), ('api', '25', 'Rq', 'API'), ('cipher', '26', 'Cy', 'Cipher'), ('math', '27', 'Mx', 'Math'), ('career', '28', 'Cr', 'Career'), ('agile', '29', 'Ag', 'Agile'), ('sec', '30', 'Se', 'Sec')] if os.path.isdir(x[0])]
CATX = {'web': 'code', 'ops': 'code', 'ai': 'data', 'py': 'code', 'api': 'code', 'cipher': 'code', 'math': 'data', 'career': 'work', 'agile': 'work', 'sec': 'code'}
n = 0
for f in sorted(glob.glob('*/index.html')):
    s = open(f, encoding='utf-8').read(); o = s
    app = not f.startswith('gs/'); EXTRA = APPONLY if app else []
    if 'data-micro-foot' in s:
        code = ["ai2", "gdev", "sql", "git", "sys", "term", "algo"] + [x[0] for x in EXTRA if CATX[x[0]] == 'code']
        data = ["ds", "stats", "fin", "ml"] + [x[0] for x in EXTRA if CATX[x[0]] == 'data']
        s = re.sub(r'(\["code", "#2B44E0", "#8392FF", \{[^}]*\}, )\[[^\]]*\]', lambda m: m.group(1) + json.dumps(code).replace('","', '", "'), s, count=1)
        s = re.sub(r'(\["data", "#D9480F", "#FF8A55", \{[^}]*\}, )\[[^\]]*\]', lambda m: m.group(1) + json.dumps(data).replace('","', '", "'), s, count=1)
        work = [x[0] for x in EXTRA if CATX[x[0]] == 'work']
        s = re.sub(r'(\["work", "#0F766E", "#5EEAD4", \{[^}]*\}, )\[[^\]]*\]', lambda m: m.group(1) + json.dumps(work).replace('","', '", "'), s, count=1)
        i = s.index('var P = [', s.index('data-micro-foot')); j = s.index('];', i)
        P = re.findall(r'\["(\w+)", "(\d+)", "(\w+)", "([\w.]+)"\]', s[i:j])
        P = [p for p in P if p[0] not in dict((x[0], 1) for x in NEW + APPONLY)] + NEW + EXTRA
        P = sorted(P, key=lambda p: int(p[1]))
        rows = ', '.join('["%s", "%s", "%s", "%s"]' % p for p in P)
        s = s[:i] + 'var P = [' + rows + s[j:]
        s = re.sub(r'n: "\d+ platforms"', 'n: "%d platforms"' % len(P), s)
        s = re.sub(r'n: "\d+ plataformas"', 'n: "%d plataformas"' % len(P), s)
        s = re.sub(r'all: "All \d+ courses"', 'all: "All %d courses"' % len(P), s)
        s = re.sub(r'all: "Todos os \d+ cursos"', 'all: "Todos os %d cursos"' % len(P), s)
        s = re.sub(r'all: "Todos los \d+ cursos"', 'all: "Todos los %d cursos"' % len(P), s)
    if 'data-micro-nav' in s:
        tail = ''.join(', %s: "%s"' % (x[0], x[0]) for x in APPONLY)
        s = re.sub(r'music: "music"(, sys: "sys")?(, term: "term", ml: "ml", algo: "algo")?(, \w+: "\w+")* \};', 'music: "music", sys: "sys", term: "term", ml: "ml", algo: "algo"' + tail + ' };', s, count=1)
        s = re.sub(r'"Music\.Micro\.html": "music"(, "Sys\.Micro\.html": "sys")?(, "Term\.Micro\.html": "term", "ML\.Micro\.html": "ml", "Algo\.Micro\.html": "algo")? \};',
                   '"Music.Micro.html": "music", "Sys.Micro.html": "sys", "Term.Micro.html": "term", "ML.Micro.html": "ml", "Algo.Micro.html": "algo" };', s, count=1)
    if s != o: open(f, 'w', encoding='utf-8').write(s); n += 1
print(n, 'pages updated')
