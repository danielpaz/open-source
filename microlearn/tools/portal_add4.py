# Leva Sys, Term, ML e Algo ao portal (/portal/index.html) e refaz o roadmap a partir de 2026-11.
# Uso: python3 tools/portal_add4.py portal/index.html /tmp/shots   (shots: <id>.webp 960x600)
import json, re, sys, base64
F, SHOTS = sys.argv[1], sys.argv[2]
s = open(F).read()
T3 = lambda e, p, x: {'en': e, 'pt': p, 'es': x}
J = lambda o: json.dumps(o, ensure_ascii=False)

def js(o):  # objeto JS no estilo do P (chaves sem aspas onde dá)
    return re.sub(r'"(\w+)":', r'\1:', J(o))

NEW = [
 dict(id='sys', n=18, sym='Sy', name='Sys.Micro', path='sys', live=True, cat='code',
  short=T3('System design', 'Sistemas', 'Sistemas'), subj=T3('System design', 'Design de sistemas', 'Diseño de sistemas'),
  tool=T3('Animated architecture diagrams', 'Diagramas de arquitetura animados', 'Diagramas de arquitectura animados'),
  tag=T3('Design systems that scale, step by step.', 'Projete sistemas que escalam, passo a passo.', 'Diseña sistemas que escalan, paso a paso.'),
  desc=T3('Load balancers, caches, queues and databases drawn as live diagrams: change the traffic and watch latency, cost and failures respond.',
          'Balanceadores, caches, filas e bancos de dados em diagramas vivos: mude o tráfego e veja latência, custo e falhas reagirem.',
          'Balanceadores, cachés, colas y bases de datos en diagramas vivos: cambia el tráfico y mira cómo responden la latencia, el costo y las fallas.'),
  topics=T3(['Load balancing', 'Caching', 'Sharding', 'Queues', 'Consensus'], ['Balanceamento de carga', 'Cache', 'Sharding', 'Filas', 'Consenso'], ['Balanceo de carga', 'Caché', 'Sharding', 'Colas', 'Consenso']),
  task=T3('Add a cache in front of the database and watch the latency drop as the hit rate grows.',
          'Ponha um cache na frente do banco de dados e veja a latência cair conforme a taxa de acerto sobe.',
          'Pon una caché delante de la base de datos y mira cómo baja la latencia al subir la tasa de aciertos.')),
 dict(id='term', n=19, sym='Tm', name='Term.Micro', path='term', live=True, cat='code',
  short=T3('Terminal', 'Terminal', 'Terminal'), subj=T3('The Linux command line', 'Linha de comando do Linux', 'Línea de comandos de Linux'),
  tool=T3('Linux shell in the browser', 'Shell Linux no navegador', 'Shell Linux en el navegador'),
  tag=T3('A real shell, right in your browser.', 'Um shell de verdade, no seu navegador.', 'Un shell de verdad, en tu navegador.'),
  desc=T3('Move around, handle files, search with grep, chain pipes and write your first scripts, typing every command in a Linux shell that runs in the page.',
          'Ande pelas pastas, mexa em arquivos, busque com grep, encadeie pipes e escreva seus primeiros scripts, digitando cada comando num shell Linux que roda na página.',
          'Muévete por las carpetas, maneja archivos, busca con grep, encadena tuberías y escribe tus primeros scripts, escribiendo cada comando en un shell Linux que corre en la página.'),
  topics=T3(['Files', 'grep and find', 'Pipes', 'Permissions', 'Shell scripts'], ['Arquivos', 'grep e find', 'Pipes', 'Permissões', 'Scripts'], ['Archivos', 'grep y find', 'Tuberías', 'Permisos', 'Scripts']),
  task=T3('Count how many lines of a sales file mention coffee with one pipeline: grep, then wc -l.',
          'Conte quantas linhas de um arquivo de vendas falam de café com um único pipeline: grep e depois wc -l.',
          'Cuenta cuántas líneas de un archivo de ventas mencionan café con una sola tubería: grep y luego wc -l.')),
 dict(id='algo', n=21, sym='Al', name='Algo.Micro', path='algo', live=True, cat='code',
  short=T3('Algorithms', 'Algoritmos', 'Algoritmos'), subj=T3('Algorithms and data structures', 'Algoritmos e estruturas de dados', 'Algoritmos y estructuras de datos'),
  tool=T3('Step-by-step animations', 'Animações passo a passo', 'Animaciones paso a paso'),
  tag=T3('Watch the algorithm think.', 'Veja o algoritmo pensar.', 'Mira pensar al algoritmo.'),
  desc=T3('Searching, sorting, hash tables, trees, graphs and dynamic programming, animated by the algorithms themselves one step at a time.',
          'Busca, ordenação, tabelas hash, árvores, grafos e programação dinâmica, animados pelos próprios algoritmos, um passo de cada vez.',
          'Búsqueda, ordenación, tablas hash, árboles, grafos y programación dinámica, animados por los propios algoritmos, un paso a la vez.'),
  topics=T3(['Big-O', 'Sorting', 'Hash tables', 'Graphs', 'Dynamic programming'], ['Big-O', 'Ordenação', 'Tabelas hash', 'Grafos', 'Programação dinâmica'], ['Big-O', 'Ordenación', 'Tablas hash', 'Grafos', 'Programación dinámica']),
  task=T3('Run binary search on 1,000 sorted numbers and count how few looks it needs.',
          'Rode a busca binária em 1.000 números ordenados e conte como ela precisa de poucas olhadas.',
          'Ejecuta la búsqueda binaria en 1.000 números ordenados y cuenta qué pocas miradas necesita.')),
 dict(id='ml', n=20, sym='Ml', name='ML.Micro', path='ml', live=True, cat='data',
  short=T3('Machine learning', 'Aprendizado de máquina', 'Aprendizaje automático'), subj=T3('Machine learning', 'Aprendizado de máquina', 'Aprendizaje automático'),
  tool=T3('Models trained in the browser', 'Modelos treinados no navegador', 'Modelos entrenados en el navegador'),
  tag=T3('Watch models learn, live.', 'Veja modelos aprenderem, ao vivo.', 'Mira cómo aprenden los modelos, en vivo.'),
  desc=T3('Regression, overfitting, k-NN, decision trees, neural networks and k-means, each one trained live in the page on data you can change.',
          'Regressão, overfitting, k-NN, árvores de decisão, redes neurais e k-means, cada um treinado ao vivo na página com dados que você pode mudar.',
          'Regresión, sobreajuste, k-NN, árboles de decisión, redes neuronales y k-means, cada uno entrenado en vivo en la página con datos que puedes cambiar.'),
  topics=T3(['Regression', 'Overfitting', 'Classification', 'Neural networks', 'k-means'], ['Regressão', 'Overfitting', 'Classificação', 'Redes neurais', 'k-means'], ['Regresión', 'Sobreajuste', 'Clasificación', 'Redes neuronales', 'k-means']),
  task=T3('Raise the polynomial degree and watch the training error fall while the test error climbs.',
          'Aumente o grau do polinômio e veja o erro de treino cair enquanto o erro de teste sobe.',
          'Sube el grado del polinomio y mira cómo baja el error de entrenamiento mientras sube el de prueba.')),
]
COL = {'sys': ('#2F45C9', '#91A7FF'), 'term': ('#15803D', '#5BD58A'), 'ml': ('#7C3AED', '#B794F6'), 'algo': ('#0F766E', '#4FD1C5')}
Q = {
 'sys': dict(q=T3('Reads are slow because every request hits the database. What helps most?', 'As leituras estão lentas porque toda requisição vai ao banco. O que mais ajuda?', 'Las lecturas son lentas porque cada petición va a la base de datos. ¿Qué ayuda más?'),
   o=[T3('A cache in front of the database', 'Um cache na frente do banco', 'Una caché delante de la base de datos'), T3('A bigger log file', 'Um arquivo de log maior', 'Un archivo de log más grande'), T3('Fewer web servers', 'Menos servidores web', 'Menos servidores web')], a=0,
   x=T3('A cache answers repeated reads from memory, so most requests never reach the database.', 'Um cache responde leituras repetidas da memória, e a maioria das requisições nem chega ao banco.', 'Una caché responde lecturas repetidas desde la memoria, y la mayoría de las peticiones ni llega a la base de datos.')),
 'term': dict(q=T3('Which command lists the files in the current folder?', 'Qual comando lista os arquivos da pasta atual?', '¿Qué comando lista los archivos de la carpeta actual?'),
   o=[['ls'], ['cd'], ['pwd']], a=0,
   x=T3('ls lists the contents; cd changes folder; pwd prints where you are.', 'ls lista o conteúdo; cd troca de pasta; pwd mostra onde você está.', 'ls lista el contenido; cd cambia de carpeta; pwd muestra dónde estás.')),
 'ml': dict(q=T3('A model is perfect on training data but bad on new data. What is this called?', 'Um modelo é perfeito nos dados de treino, mas ruim em dados novos. Como se chama isso?', 'Un modelo es perfecto con los datos de entrenamiento, pero malo con datos nuevos. ¿Cómo se llama?'),
   o=[T3('Overfitting', 'Overfitting (sobreajuste)', 'Sobreajuste'), T3('Normalization', 'Normalização', 'Normalización'), T3('Clustering', 'Agrupamento', 'Agrupamiento')], a=0,
   x=T3('It memorized the noise of the training set instead of the pattern, so it does not generalize.', 'Ele decorou o ruído do treino em vez do padrão, e por isso não generaliza.', 'Memorizó el ruido del entrenamiento en lugar del patrón, así que no generaliza.')),
 'algo': dict(q=T3('How many looks does binary search need, at most, for 1,000 sorted items?', 'Quantas olhadas a busca binária precisa, no máximo, com 1.000 itens ordenados?', '¿Cuántas miradas necesita como máximo la búsqueda binaria con 1.000 elementos ordenados?'),
   o=[T3('About 10', 'Umas 10', 'Unas 10'), T3('About 500', 'Umas 500', 'Unas 500'), T3('1,000', '1.000', '1.000')], a=0,
   x=T3('Each look halves what is left: 1,000 → 500 → 250 … → 1 takes about 10 steps (log₂ 1,000 ≈ 10).', 'Cada olhada corta o resto pela metade: 1.000 → 500 → 250 … → 1 leva umas 10 etapas (log₂ 1.000 ≈ 10).', 'Cada mirada parte el resto por la mitad: 1.000 → 500 → 250 … → 1 lleva unos 10 pasos (log₂ 1.000 ≈ 10).')),
}

if re.search(r'\{id: ?"sys"', s):
    print('plataformas já estão no P');
else:
    # P
    j = s.index('\n];', s.index('const P = ['))
    keys = ['id', 'n', 'sym', 'name', 'path', 'live', 'short', 'subj', 'tool', 'tag', 'desc', 'topics', 'task']
    ent = ''.join(',\n ' + js({k: p[k] for k in keys}) for p in NEW)
    s = s[:j] + ent + s[j:]
    # CATS
    s = s.replace('{id:"code", ids:["ai2","py","gv","git"]', '{id:"code", ids:["ai2","py","gv","git","term","sys","algo"]', 1)
    s = s.replace('{id:"data", ids:["ds","sql","st","fin"]', '{id:"data", ids:["ds","sql","st","fin","ml"]', 1)
    assert '"term","sys","algo"' in s and '"fin","ml"' in s
    s = s.replace('name:{en:"Code & computing"', 'name:{en:"Code & computing"', 1)
    # CSS: cores (claro e os dois blocos escuros)
    light = ' '.join('--c-%s:%s;' % (k, v[0]) for k, v in COL.items())
    dark = ' '.join('--c-%s:%s;' % (k, v[1]) for k, v in COL.items())
    n = 0
    def addc(m):
        global n; n += 1
        return m.group(0) + (' ' + light if n == 1 else ' ' + dark)
    s = re.sub(r'--c-py:#[0-9A-Fa-f]{6};', addc, s)
    assert n == 3, n
    # Q (desafio do dia)
    i = s.index('const Q = {') + len('const Q = {')
    s = s[:i] + '\n' + ''.join(' %s:%s,\n' % (k, js(v)) for k, v in Q.items()) + s[i:]
    # SHOT
    i = s.index('const SHOT') ; i = s.index('{', i) + 1
    shots = ''.join('  %s:"data:image/webp;base64,%s",' % (k, base64.b64encode(open('%s/%s.webp' % (SHOTS, k), 'rb').read()).decode()) for k in ['sys', 'term', 'ml', 'algo'])
    s = s[:i] + shots + s[i:]

# demos do Lab do portal
if '/*DEMOS4*/' not in s:
    i = s.index('const D = {};') + len('const D = {};')
    s = s[:i] + '\n' + open(__file__.rsplit('/',1)[0] + '/portal_demos4.js').read() + s[i:]
# NANO: 20 por plataforma, com a ideia (sub da lição) como "i"
i = s.index('const NANO = /*NANO*/') + len('const NANO = /*NANO*/')
nano, e = json.JSONDecoder().raw_decode(s, i)
nano = [x for x in nano if x['p'] not in ('sys', 'term', 'ml', 'algo')]
for p in ['sys', 'term', 'ml', 'algo']:
    h = open('%s/index.html' % p).read()
    k = h.index('window.__MICRO_NANO=') + len('window.__MICRO_NANO=')
    d, _ = json.JSONDecoder().raw_decode(h, k)
    for q in d['q']:
        m = re.search(r'"id":\s*"%s",\s*"min".{0,400}?"sub":\s*' % re.escape(q['l']), h, re.S)
        sub, _ = json.JSONDecoder().raw_decode(h, m.end())
        nano.append({'p': p, 'l': q['l'], 't': q['t'], 'i': T3(*sub), 'q': q['q'], 'o': q['o'], 'a': q['a'], 'x': q['x']})
s = s[:i] + J(nano) + s[e:]

# ROADMAP
i = s.index('const RM = ') + len('const RM = ')
RM, e = json.JSONDecoder().raw_decode(s, i)
items = {x['id']: x for x in RM['items']}
for k in ['term', 'ml', 'algo']: items.pop(k, None)
if 'mindmap' not in items:
    items['mindmap'] = {'id': 'mindmap', 'name': 'MindMap.Micro', 'cat': 'work', 'ph': 'p5', 'cert': None,
        'subj': T3('Mind maps and visual thinking', 'Mapas mentais e pensamento visual', 'Mapas mentales y pensamiento visual'), 'tool': 'jsMind · Markmap', 'pre': []}
cat_work = next((x['cat'] for x in RM['items'] if x['id'] == 'career'), 'work')
items['mindmap']['cat'] = cat_work
PH = [
 ('p0', T3('Live today', 'No ar hoje', 'En línea hoy'), T3('21 platforms · 420 Nanos · certificate in 20 courses', '21 plataformas · 420 Nanos · certificado em 20 cursos', '21 plataformas · 420 Nanos · certificado en 20 cursos')),
 ('p1', T3('Dec 2026–Mar 2027', 'Dez 2026–mar 2027', 'Dic 2026–mar 2027'), T3('Schools and the first new platforms', 'Escolas e as primeiras plataformas novas', 'Escuelas y las primeras plataformas nuevas')),
 ('p2', T3('Apr–Jun 2027', 'Abr–jun 2027', 'Abr–jun 2027'), T3('Work & career', 'Trabalho e carreira', 'Trabajo y carrera')),
 ('p3', T3('Jul–Sep 2027', 'Jul–set 2027', 'Jul–sep 2027'), T3('Data, security and Web3', 'Dados, segurança e Web3', 'Datos, seguridad y Web3')),
 ('p4', T3('Oct–Dec 2027', 'Out–dez 2027', 'Oct–dic 2027'), T3('Building software for real', 'Software de verdade', 'Software de verdad')),
 ('p5', T3('2028', '2028', '2028'), T3('Science, creation and everyday skills', 'Ciência, criação e dia a dia', 'Ciencia, creación y día a día')),
]
RM['phases'] = [{'id': a, 'when': b, 'sub': c} for a, b, c in PH]
PLAN = {'p1': ['web', 'ops', 'ai'], 'p2': ['career', 'api', 'math', 'cipher'], 'p3': ['agile', 'chain', 'bio', 'bi', 'sec'],
        'p4': ['qa', 'ux', 'product', 'net', 'cloud']}
for ph, ids in PLAN.items():
    for k in ids: items[k]['ph'] = ph
for k, x in items.items():
    if x['ph'] not in PLAN: x['ph'] = 'p5'
    x['cert'] = x['ph']   # toda plataforma nova já entra com prova certificada
order = [k for ph in ['p1', 'p2', 'p3', 'p4'] for k in PLAN[ph]] + [k for k in items if items[k]['ph'] == 'p5']
RM['items'] = [items[k] for k in order]
M = lambda ph, k, t, d: {'ph': ph, 'k': k, 't': t, 'd': d}
RM['ms'] = [
 M('p0', 'cert', T3('Certified exam and certificate in 20 courses', 'Prova certificada e certificado em 20 cursos', 'Examen certificado y certificado en 20 cursos'),
   T3('Finish a course, pass with 80 or more and get a PDF with a verification code, in English, Portuguese or Spanish.', 'Conclua um curso, passe com 80 ou mais e receba um PDF com código de verificação, em inglês, português ou espanhol.', 'Completa un curso, aprueba con 80 o más y recibe un PDF con código de verificación, en inglés, portugués o español.')),
 M('p0', 'market', T3('On the Google Workspace Marketplace', 'Na Google Workspace Marketplace', 'En Google Workspace Marketplace'),
   T3('Install Microlearn in your Google account, save your progress report and certificates to Google Drive and share lessons to Google Classroom.', 'Instale o Microlearn na sua conta Google, salve o relatório de progresso e os certificados no Google Drive e compartilhe aulas no Google Classroom.', 'Instala Microlearn en tu cuenta de Google, guarda tu informe de progreso y tus certificados en Google Drive y comparte lecciones en Google Classroom.')),
 M('p0', 'app', T3('Verifiable and on LinkedIn', 'Verificável e no LinkedIn', 'Verificable y en LinkedIn'),
   T3('Every certificate has a public verification page and a one-click "Add to LinkedIn" button.', 'Todo certificado tem página pública de verificação e botão "Adicionar ao LinkedIn" em um clique.', 'Cada certificado tiene una página pública de verificación y un botón "Agregar a LinkedIn" en un clic.')),
 M('p0', 'school', T3('School license', 'Licença para escolas', 'Licencia para escuelas'),
   T3('One yearly plan: unlimited certificates for every account in the school domain.', 'Um plano anual: certificados ilimitados para todas as contas do domínio da escola.', 'Un plan anual: certificados ilimitados para todas las cuentas del dominio de la escuela.')),
 M('p1', 'cert', T3('Certificate for Py.Micro', 'Certificado para o Py.Micro', 'Certificado para Py.Micro'),
   T3('Python joins the certified courses.', 'O Python entra nos cursos certificados.', 'Python se suma a los cursos certificados.')),
 M('p2', 'cert', T3('Career path certificates', 'Certificados de trilha de carreira', 'Certificados de ruta profesional'),
   T3('Pass every course in a path (for example Data & AI) and get one certificate for the whole path.', 'Passe em todos os cursos de uma trilha (por exemplo, Dados e IA) e ganhe um certificado da trilha inteira.', 'Aprueba todos los cursos de una ruta (por ejemplo, Datos e IA) y obtén un certificado de toda la ruta.')),
 M('p2', 'cat', T3('New category: Work & career', 'Nova categoria: Trabalho e carreira', 'Nueva categoría: Trabajo y carrera'),
   T3('Career, agile and workplace skills join the catalog.', 'Carreira, métodos ágeis e habilidades de trabalho entram no catálogo.', 'Carrera, métodos ágiles y habilidades de trabajo entran al catálogo.')),
 M('p4', 'cert', T3('Category certificates', 'Certificados de categoria', 'Certificados de categoría'),
   T3('One certificate for a whole area, such as Code & computing.', 'Um certificado para uma área inteira, como Programação e computação.', 'Un certificado para un área entera, como Programación e informática.')),
]
s = s[:i] + J(RM) + s[e:]
for a, b in [('microlearning in 17 subjects', 'microlearning in 21 subjects'), ('· 17 platforms"', '· 21 platforms"'), ('· 17 plataformas"', '· 21 plataformas"')]:
    s = s.replace(a, b)
open(F, 'w').write(s)
print('ok', len(RM['items']), 'planejadas;', len(nano), 'nanos')
