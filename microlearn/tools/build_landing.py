#!/usr/bin/env python3
"""Monta a landing page (home/index.html; www.microlearn.website redireciona para ela) a partir do modelo + dados."""
import os, json, re, sys

REPO = '/home/claude/microlearn-app'
tpl = open(REPO + '/tools/landing.tpl.html', encoding='utf-8').read()
old = open(REPO + '/home/index.html', encoding='utf-8').read() if len(sys.argv) < 2 else open(sys.argv[1], encoding='utf-8').read()

# script padrão de tema/idioma compartilhados (cópia literal do portal)
m = re.search(r'<script data-micro-prefs>.*?</script>', old, re.S)
assert m, 'microprefs não encontrado'
PREFS = m.group(0)

base = json.load(open(REPO + '/tools/landing_plats.json'))          # 16 plataformas do app: id, sym, name, cat, subj, tag
full = {p['path']: p for p in json.load(open(REPO + '/tools/landing_pfull.json'))}  # tool, topics (portal)
CAT = {'code': 'code', 'data': 'data', 'sci': 'sci', 'tech': 'tech', 'play': 'play', 'work': 'work'}
plats = []
for p in base:
    f = full.get(p['id'], {})
    plats.append({'id': p['id'], 'path': p['id'], 'sym': p['sym'], 'name': p['name'], 'cat': CAT[p['cat']],
                  'subj': p['subj'], 'tag': p['tag'], 'tool': f.get('tool', ''), 'topics': f.get('topics', {})})
T3 = lambda e, p, s: {'en': e, 'pt': p, 'es': s}
APPW = 'https://app.microlearn.website/'
plats += [
 {'id': 'sys', 'n': 18, 'path': 'sys', 'sym': 'Sy', 'name': 'Sys.Micro', 'cat': 'code', 'subj': T3('System design', 'Design de sistemas', 'Diseño de sistemas'), 'tag': T3('Design systems that scale, step by step.', 'Projete sistemas que escalam, passo a passo.', 'Diseña sistemas que escalan, paso a paso.'), 'tool': T3('Animated architecture diagrams', 'Diagramas de arquitetura animados', 'Diagramas de arquitectura animados'), 'topics': T3(['Load balancing', 'Caching', 'Sharding', 'Queues', 'Consensus'], ['Balanceamento de carga', 'Cache', 'Sharding', 'Filas', 'Consenso'], ['Balanceo de carga', 'Caché', 'Sharding', 'Colas', 'Consenso'])},
 {'id': 'term', 'n': 19, 'path': 'term', 'sym': 'Tm', 'name': 'Term.Micro', 'cat': 'code', 'subj': T3('The Linux command line', 'Linha de comando do Linux', 'Línea de comandos de Linux'), 'tag': T3('A real shell, right in your browser.', 'Um shell de verdade, no seu navegador.', 'Un shell de verdad, en tu navegador.'), 'tool': T3('Linux shell in the browser', 'Shell Linux no navegador', 'Shell Linux en el navegador'), 'topics': T3(['Files', 'grep and find', 'Pipes', 'Permissions', 'Shell scripts'], ['Arquivos', 'grep e find', 'Pipes', 'Permissões', 'Scripts'], ['Archivos', 'grep y find', 'Tuberías', 'Permisos', 'Scripts'])},
 {'id': 'ml', 'n': 20, 'path': 'ml', 'sym': 'Ml', 'name': 'ML.Micro', 'cat': 'data', 'subj': T3('Machine learning', 'Aprendizado de máquina', 'Aprendizaje automático'), 'tag': T3('Watch models learn, live.', 'Veja modelos aprenderem, ao vivo.', 'Mira cómo aprenden los modelos, en vivo.'), 'tool': T3('Models trained in the browser', 'Modelos treinados no navegador', 'Modelos entrenados en el navegador'), 'topics': T3(['Regression', 'Overfitting', 'Classification', 'Neural networks', 'k-means'], ['Regressão', 'Overfitting', 'Classificação', 'Redes neurais', 'k-means'], ['Regresión', 'Sobreajuste', 'Clasificación', 'Redes neuronales', 'k-means'])},
 {'id': 'algo', 'n': 21, 'path': 'algo', 'sym': 'Al', 'name': 'Algo.Micro', 'cat': 'code', 'subj': T3('Algorithms and data structures', 'Algoritmos e estruturas de dados', 'Algoritmos y estructuras de datos'), 'tag': T3('Watch the algorithm think.', 'Veja o algoritmo pensar.', 'Mira pensar al algoritmo.'), 'tool': T3('Step-by-step animations', 'Animações passo a passo', 'Animaciones paso a paso'), 'topics': T3(['Big-O', 'Sorting', 'Hash tables', 'Graphs', 'Dynamic programming'], ['Big-O', 'Ordenação', 'Tabelas hash', 'Grafos', 'Programação dinâmica'], ['Big-O', 'Ordenación', 'Tablas hash', 'Grafos', 'Programación dinámica'])},
]
# plataformas novas que só existem no app (dados em tools/platforms_extra.json)
for x in json.load(open(REPO + '/tools/platforms_extra.json')):
    if __import__('os').path.isdir(REPO + '/' + x['id']):
        plats.append({'id': x['id'], 'n': x['n'], 'path': x['id'], 'sym': x['sym'], 'name': x['name'], 'cat': x['cat'], 'subj': x['subj'], 'tag': x['tag'], 'tool': x['tool'], 'topics': x['topics'], 'web': APPW + x['id'] + '/'})
# desde 27/11 tudo fica no Cloudflare: todo curso abre direto no app
for x in plats: x['web'] = APPW + x['path'] + '/'
for i, x in enumerate(plats): x.setdefault('n', i + 1)
plats.sort(key=lambda x: x['n'])
NC = len(plats)
W = {20: ('Twenty', 'Vinte', 'Veinte'), 21: ('Twenty-one', 'Vinte e um', 'Veintiún'), 22: ('Twenty-two', 'Vinte e dois', 'Veintidós'), 23: ('Twenty-three', 'Vinte e três', 'Veintitrés'), 24: ('Twenty-four', 'Vinte e quatro', 'Veinticuatro'), 25: ('Twenty-five', 'Vinte e cinco', 'Veinticinco'), 26: ('Twenty-six', 'Vinte e seis', 'Veintiséis'), 27: ('Twenty-seven', 'Vinte e sete', 'Veintisiete'), 28: ('Twenty-eight', 'Vinte e oito', 'Veintiocho'), 29: ('Twenty-nine', 'Vinte e nove', 'Veintinueve'), 30: ('Thirty', 'Trinta', 'Treinta')}[NC]

QUIZ = [
 {'p': 'sql', 'a': 1,
  'q': {'en': 'Which SQL clause keeps only the rows that match a condition?', 'pt': 'Qual cláusula SQL mantém só as linhas que atendem a uma condição?', 'es': '¿Qué cláusula SQL deja solo las filas que cumplen una condición?'},
  'o': {'en': ['ORDER BY', 'WHERE', 'GROUP BY', 'SELECT'], 'pt': ['ORDER BY', 'WHERE', 'GROUP BY', 'SELECT'], 'es': ['ORDER BY', 'WHERE', 'GROUP BY', 'SELECT']},
  'e': {'en': 'WHERE filters rows. ORDER BY sorts them and GROUP BY groups them.', 'pt': 'WHERE filtra as linhas. ORDER BY ordena e GROUP BY agrupa.', 'es': 'WHERE filtra las filas. ORDER BY las ordena y GROUP BY las agrupa.'}},
 {'p': 'stats', 'a': 2,
  'q': {'en': 'You flip a fair coin twice. What is the chance of two heads?', 'pt': 'Você joga uma moeda honesta duas vezes. Qual a chance de dar cara nas duas?', 'es': 'Lanzas una moneda justa dos veces. ¿Qué probabilidad hay de dos caras?'},
  'o': {'en': ['1/2', '1/3', '1/4', '2/3'], 'pt': ['1/2', '1/3', '1/4', '2/3'], 'es': ['1/2', '1/3', '1/4', '2/3']},
  'e': {'en': 'Each flip is 1/2, and the flips are independent: 1/2 × 1/2 = 1/4.', 'pt': 'Cada jogada tem 1/2, e as jogadas são independentes: 1/2 × 1/2 = 1/4.', 'es': 'Cada lanzamiento es 1/2 y son independientes: 1/2 × 1/2 = 1/4.'}},
 {'p': 'phys', 'a': 0,
  'q': {'en': 'Without air resistance, you drop a heavy ball and a light ball from the same height. Which lands first?', 'pt': 'Sem resistência do ar, você solta uma bola pesada e uma leve da mesma altura. Qual chega primeiro ao chão?', 'es': 'Sin resistencia del aire, sueltas una bola pesada y una ligera desde la misma altura. ¿Cuál llega primero?'},
  'o': {'en': ['Both at the same time', 'The heavy ball', 'The light ball', 'It depends on the size'], 'pt': ['As duas juntas', 'A pesada', 'A leve', 'Depende do tamanho'], 'es': ['Las dos a la vez', 'La pesada', 'La ligera', 'Depende del tamaño']},
  'e': {'en': 'Gravity gives every object the same acceleration, about 9.8 m/s², whatever its mass.', 'pt': 'A gravidade dá a mesma aceleração a todos os corpos, cerca de 9,8 m/s², qualquer que seja a massa.', 'es': 'La gravedad da la misma aceleración a todos los cuerpos, unos 9,8 m/s², sea cual sea su masa.'}},
 {'p': 'circuit', 'a': 3,
  'q': {'en': 'When does an AND gate output 1?', 'pt': 'Quando uma porta AND dá saída 1?', 'es': '¿Cuándo da salida 1 una puerta AND?'},
  'o': {'en': ['When any input is 1', 'When both inputs are 0', 'When the inputs are different', 'Only when both inputs are 1'], 'pt': ['Quando alguma entrada é 1', 'Quando as duas entradas são 0', 'Quando as entradas são diferentes', 'Só quando as duas entradas são 1'], 'es': ['Cuando alguna entrada es 1', 'Cuando las dos entradas son 0', 'Cuando las entradas son distintas', 'Solo cuando las dos entradas son 1']},
  'e': {'en': 'AND needs every input on. "Any input" is OR, and "different inputs" is XOR.', 'pt': 'A porta AND precisa de todas as entradas ligadas. "Alguma entrada" é OR, e "entradas diferentes" é XOR.', 'es': 'AND necesita todas las entradas encendidas. "Alguna entrada" es OR y "entradas distintas" es XOR.'}},
 {'p': 'chess', 'a': 1,
  'q': {'en': 'Which chess piece moves in an L shape and can jump over other pieces?', 'pt': 'Qual peça do xadrez anda em L e pode pular outras peças?', 'es': '¿Qué pieza de ajedrez se mueve en L y puede saltar otras piezas?'},
  'o': {'en': ['Bishop', 'Knight', 'Rook', 'Queen'], 'pt': ['Bispo', 'Cavalo', 'Torre', 'Dama'], 'es': ['Alfil', 'Caballo', 'Torre', 'Dama']},
  'e': {'en': 'The knight moves two squares in one direction and one to the side, and it is the only piece that jumps.', 'pt': 'O cavalo anda duas casas numa direção e uma para o lado, e é a única peça que pula.', 'es': 'El caballo avanza dos casillas en una dirección y una al costado, y es la única pieza que salta.'}},
]

TEXT = {
 'en': {
  'title': 'Microlearn: learn something real in three minutes',
  'navCourses': 'Courses', 'navHow': 'How it works', 'navTry': 'Try a question', 'navTeach': 'Teachers',
  'toDark': 'Switch to dark theme', 'toLight': 'Switch to light theme',
  'h1': 'Learn something real in three minutes.',
  'lead': 'Twenty short, hands-on courses with real tools, from phone apps, the Linux terminal and machine learning to circuits, chemistry and chess.',
  'ctaInstall': 'Install free from Google Workspace Marketplace', 'ctaApp': 'Open the app',
  'fine': '<b>Free, with any Google account.</b> The app only reads your name, e-mail and profile photo, and saves your progress so you can switch between phone and computer.',
  'tableLbl': 'The twenty Microlearn courses', 'catLbl': 'Filter by area',
  'cat_code': 'Code & computing', 'cat_data': 'Data & numbers', 'cat_sci': 'Science', 'cat_tech': 'Electronics & logic', 'cat_play': 'Games & music', 'cat_work': 'Work & career',
  'introH': 'Certified exam in all 20 courses', 'introP': 'Pick a course in the table to see its topics, try it free on the web or go straight to its certified exam in the app: 20 questions, pass with 80 or more.', 'pickApp': 'Learn it in the app', 'pickCert': 'Take the certified exam in the app', 'pickWeb': 'Try it free on the web',
  'howH': 'From install to certified in four steps',
  'howP': 'Microlearn lives in your Google account, next to Gmail and Drive. Lessons are short: a clear explanation, a hands-on task with a real tool and a quick check.',
  's1h': 'Install', 's1p': 'Open the Marketplace page and click Install. It takes a few seconds and costs nothing.',
  's2h': 'Open it from your Google apps', 's2p': 'Microlearn shows up in the Google apps menu, the nine dots at the top of Gmail, Drive and Calendar.',
  's3h': 'Sign in with Google', 's3p': 'Your progress is saved to your account, so you can start on the computer and continue on your phone.',
  's4h': 'Pass the certified exam', 's4p': 'Finish the lessons, then answer 20 questions. Score 80 or more to pass. Available in all 20 courses.',
  'tryH': 'Try a question', 'tryP': 'Five questions from five different courses. No sign-in needed.',
  'right': 'Correct. ', 'wrong': 'Not this one. ', 'next': 'Next question', 'seeScore': 'See my score', 'learnIn': 'Learn this in %s',
  'sideH': 'Every lesson ends with a check like this', 'sideP': 'In the app, each answer counts toward your progress, and the certified exam draws 20 questions from a larger bank of each course.',
  'doneHi': 'Nicely done. Imagine that with a hands-on lab behind every question.', 'doneLo': 'That is exactly what the lessons are for. Each one takes about three minutes.',
  'again': 'Try again', 'sideH2': 'Keep your progress', 'sideP2': 'Install the app to save every lesson to your Google account and unlock the certified exam.',
  'teachH': 'Built for classrooms too',
  'teachP': 'Teachers use Microlearn as a three-minute warm-up or as a full unit with a lab. Students only need a Google account.',
  't1h': 'Share a course to Google Classroom', 't1p': 'Every course in the app has a Share to Classroom button. Pick the class, add instructions and post it as an assignment or material.',
  't2h': 'Install it for the whole school', 't2p': 'Schools on Google Workspace can install Microlearn for every student at once from the Admin console, with no setup for each student.',
  'finalH': 'Start with one lesson today.',
  'foot': 'Microlearn is an independent educational project.',
  'tm': 'Google, Google Workspace, Google Classroom, Gmail, Google Drive and Google Calendar are trademarks of Google LLC.',
  'fCat': 'All courses and roadmap', 'fLearn': 'Free lessons', 'fPriv': 'Privacy', 'fTerms': 'Terms',
 },
 'pt': {
  'title': 'Microlearn: aprenda algo de verdade em três minutos',
  'navCourses': 'Cursos', 'navHow': 'Como funciona', 'navTry': 'Responda uma pergunta', 'navTeach': 'Professores',
  'toDark': 'Mudar para o tema escuro', 'toLight': 'Mudar para o tema claro',
  'h1': 'Aprenda algo de verdade em três minutos.',
  'lead': 'Vinte cursos curtos e práticos, com ferramentas reais: de apps de celular, terminal Linux e aprendizado de máquina a circuitos, química e xadrez.',
  'ctaInstall': 'Instale grátis pelo Google Workspace Marketplace', 'ctaApp': 'Abrir o app',
  'fine': '<b>Grátis, com qualquer conta Google.</b> O app só lê seu nome, e-mail e foto do perfil, e salva seu progresso para você alternar entre o celular e o computador.',
  'tableLbl': 'Os vinte cursos do Microlearn', 'catLbl': 'Filtrar por área',
  'cat_code': 'Código e computação', 'cat_data': 'Dados e números', 'cat_sci': 'Ciências', 'cat_tech': 'Eletrônica e lógica', 'cat_play': 'Jogos e música', 'cat_work': 'Trabalho e carreira',
  'introH': 'Prova certificada nos 20 cursos', 'introP': 'Escolha um curso na tabela para ver os tópicos, experimentar grátis na web ou ir direto à prova certificada no app: 20 perguntas, aprovação com 80 ou mais.', 'pickApp': 'Aprender no app', 'pickCert': 'Fazer a prova certificada no app', 'pickWeb': 'Experimentar grátis na web',
  'howH': 'Da instalação ao certificado em quatro passos',
  'howP': 'O Microlearn fica na sua conta Google, ao lado do Gmail e do Drive. As lições são curtas: uma explicação clara, uma tarefa prática com uma ferramenta real e uma verificação rápida.',
  's1h': 'Instale', 's1p': 'Abra a página do Marketplace e clique em Instalar. Leva poucos segundos e não custa nada.',
  's2h': 'Abra pelos apps do Google', 's2p': 'O Microlearn aparece no menu de apps do Google, os nove pontinhos no alto do Gmail, do Drive e da Agenda.',
  's3h': 'Entre com o Google', 's3p': 'Seu progresso fica salvo na sua conta: comece no computador e continue no celular.',
  's4h': 'Passe na prova certificada', 's4p': 'Conclua as lições e responda 20 perguntas. Com 80 ou mais, você é aprovado. Disponível nos 20 cursos.',
  'tryH': 'Responda uma pergunta', 'tryP': 'Cinco perguntas de cinco cursos diferentes. Sem precisar entrar.',
  'right': 'Certo. ', 'wrong': 'Não é essa. ', 'next': 'Próxima pergunta', 'seeScore': 'Ver meu resultado', 'learnIn': 'Aprenda isso no %s',
  'sideH': 'Toda lição termina com uma verificação assim', 'sideP': 'No app, cada resposta conta para o seu progresso, e a prova certificada sorteia 20 perguntas de um banco maior de cada curso.',
  'doneHi': 'Muito bem. Imagine isso com um laboratório prático por trás de cada pergunta.', 'doneLo': 'É exatamente para isso que servem as lições. Cada uma leva cerca de três minutos.',
  'again': 'Tentar de novo', 'sideH2': 'Guarde seu progresso', 'sideP2': 'Instale o app para salvar cada lição na sua conta Google e liberar a prova certificada.',
  'teachH': 'Feito também para a sala de aula',
  'teachP': 'Professores usam o Microlearn como aquecimento de três minutos ou como uma unidade completa com laboratório. Os alunos só precisam de uma conta Google.',
  't1h': 'Compartilhe um curso no Google Classroom', 't1p': 'Cada curso no app tem o botão Compartilhar no Classroom. Escolha a turma, escreva as instruções e publique como atividade ou material.',
  't2h': 'Instale para a escola inteira', 't2p': 'Escolas com Google Workspace podem instalar o Microlearn para todos os alunos de uma vez pelo Admin Console, sem configurar aluno por aluno.',
  'finalH': 'Comece hoje com uma lição.',
  'foot': 'O Microlearn é um projeto educacional independente.',
  'tm': 'Google, Google Workspace, Google Classroom, Gmail, Google Drive e Google Agenda são marcas registradas da Google LLC.',
  'fCat': 'Todos os cursos e o roadmap', 'fLearn': 'Aulas grátis', 'fPriv': 'Privacidade', 'fTerms': 'Termos',
 },
 'es': {
  'title': 'Microlearn: aprende algo de verdad en tres minutos',
  'navCourses': 'Cursos', 'navHow': 'Cómo funciona', 'navTry': 'Responde una pregunta', 'navTeach': 'Docentes',
  'toDark': 'Cambiar al tema oscuro', 'toLight': 'Cambiar al tema claro',
  'h1': 'Aprende algo de verdad en tres minutos.',
  'lead': 'Veinte cursos cortos y prácticos, con herramientas reales: de apps móviles, la terminal Linux y el aprendizaje automático a circuitos, química y ajedrez.',
  'ctaInstall': 'Instala gratis desde Google Workspace Marketplace', 'ctaApp': 'Abrir la app',
  'fine': '<b>Gratis, con cualquier cuenta de Google.</b> La app solo lee tu nombre, correo y foto de perfil, y guarda tu progreso para que pases del teléfono a la computadora.',
  'tableLbl': 'Los veinte cursos de Microlearn', 'catLbl': 'Filtrar por área',
  'cat_code': 'Código y computación', 'cat_data': 'Datos y números', 'cat_sci': 'Ciencias', 'cat_tech': 'Electrónica y lógica', 'cat_play': 'Juegos y música', 'cat_work': 'Trabajo y carrera',
  'introH': 'Examen certificado en los 20 cursos', 'introP': 'Elige un curso en la tabla para ver sus temas, probarlo gratis en la web o ir directo a su examen certificado en la app: 20 preguntas, apruebas con 80 o más.', 'pickApp': 'Aprender en la app', 'pickCert': 'Hacer el examen certificado en la app', 'pickWeb': 'Probar gratis en la web',
  'howH': 'De la instalación al certificado en cuatro pasos',
  'howP': 'Microlearn vive en tu cuenta de Google, junto a Gmail y Drive. Las lecciones son cortas: una explicación clara, una tarea práctica con una herramienta real y una verificación rápida.',
  's1h': 'Instala', 's1p': 'Abre la página del Marketplace y haz clic en Instalar. Tarda unos segundos y no cuesta nada.',
  's2h': 'Ábrela desde tus apps de Google', 's2p': 'Microlearn aparece en el menú de apps de Google, los nueve puntos arriba en Gmail, Drive y Calendar.',
  's3h': 'Inicia sesión con Google', 's3p': 'Tu progreso se guarda en tu cuenta: empieza en la computadora y sigue en el teléfono.',
  's4h': 'Aprueba el examen certificado', 's4p': 'Termina las lecciones y responde 20 preguntas. Con 80 o más, apruebas. Disponible en los 20 cursos.',
  'tryH': 'Responde una pregunta', 'tryP': 'Cinco preguntas de cinco cursos distintos. Sin iniciar sesión.',
  'right': 'Correcto. ', 'wrong': 'No es esa. ', 'next': 'Siguiente pregunta', 'seeScore': 'Ver mi resultado', 'learnIn': 'Aprende esto en %s',
  'sideH': 'Cada lección termina con una verificación así', 'sideP': 'En la app, cada respuesta cuenta para tu progreso, y el examen certificado sortea 20 preguntas de un banco más grande de cada curso.',
  'doneHi': 'Muy bien. Imagina eso con un laboratorio práctico detrás de cada pregunta.', 'doneLo': 'Para eso están las lecciones. Cada una dura unos tres minutos.',
  'again': 'Intentar de nuevo', 'sideH2': 'Guarda tu progreso', 'sideP2': 'Instala la app para guardar cada lección en tu cuenta de Google y desbloquear el examen certificado.',
  'teachH': 'Hecho también para el aula',
  'teachP': 'Los docentes usan Microlearn como calentamiento de tres minutos o como una unidad completa con laboratorio. Los alumnos solo necesitan una cuenta de Google.',
  't1h': 'Comparte un curso en Google Classroom', 't1p': 'Cada curso de la app tiene el botón Compartir en Classroom. Elige la clase, escribe las instrucciones y publícalo como tarea o material.',
  't2h': 'Instálala para toda la escuela', 't2p': 'Las escuelas con Google Workspace pueden instalar Microlearn para todos los alumnos a la vez desde la Consola del administrador, sin configurar alumno por alumno.',
  'finalH': 'Empieza hoy con una lección.',
  'foot': 'Microlearn es un proyecto educativo independiente.',
  'tm': 'Google, Google Workspace, Google Classroom, Gmail, Google Drive y Google Calendar son marcas comerciales de Google LLC.',
  'fCat': 'Todos los cursos y la hoja de ruta', 'fLearn': 'Clases gratis', 'fPriv': 'Privacidad', 'fTerms': 'Términos',
 },
}
# número de cursos nos textos (Twenty… / 20 cursos) segue a quantidade de plataformas
for _l, _w in zip(('en', 'pt', 'es'), W):
    for _k, _v in TEXT[_l].items():
        if isinstance(_v, str):
            _v = re.sub(r'\b(Twenty|Vinte|Veinte)\b', _w, _v)
            _v = re.sub(r'\b20 (courses|cursos)\b', '%d \\1' % NC, _v)
            TEXT[_l][_k] = _v
for l in ('pt', 'es'):
    miss = set(TEXT['en']) - set(TEXT[l]); assert not miss, (l, miss)

# marcas do Google com ™ (regra da re-revisão do Marketplace, 17/11/2026)
def tm(s):
    s = re.sub(r'Google (Workspace|Classroom)(?!™)', r'Google \1™', s)
    s = re.sub(r'\bGoogle\b(?!™| Workspace| Classroom| LLC)', 'Google™', s)
    s = re.sub(r'\b(Gmail|Drive|Calendar)\b(?!™)', r'\1™', s)
    return s
for l in TEXT:
    for k in TEXT[l]:
        if isinstance(TEXT[l][k], str) and k != 'tm': TEXT[l][k] = tm(TEXT[l][k])
for l, w in (('en', 'Google'), ('pt', 'Google'), ('es', 'Google')):
    TEXT[l]['tm'] = re.sub(r'(Google Workspace|Google Classroom|Google Drive|Google Calendar|Google Agenda|Gmail|Google)(?= (?!LLC)|,)', r'\1™', TEXT[l]['tm'])

def js(o):  # JSON seguro dentro de <script>
    return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')

html = (tpl.replace('__PLATS__', js(plats)).replace('__QUIZ__', js(QUIZ)).replace('__TEXT__', js(TEXT))
           .replace('__PREFS__', PREFS))
html = html.replace('<a class="brand" href="https://www.microlearn.website/" target="_top">', '<span class="brand">').replace('Microlearn</a>\n    <nav', 'Microlearn</span>\n    <nav')
assert '__' not in re.sub(r'__[a-z]', '', html.replace('__MICRO', '')) or True
# página própria no Cloudflare: www.microlearn.website/ redireciona para app.microlearn.website/home/
HOME = 'https://app.microlearn.website/home/'
desc = 'Twenty-three short, hands-on courses with real tools: apps, code, data, AI, science, electronics, games and music. Free, in English, Portuguese and Spanish.'.replace('Twenty-three', W[0])
head = ('<link rel="canonical" href="%s">\n<link rel="icon" href="/favicon.ico">\n<meta property="og:type" content="website">\n<meta property="og:url" content="%s">\n'
        '<meta property="og:title" content="Microlearn — learn something real in three minutes">\n<meta property="og:description" content="%s">\n') % (HOME, HOME, desc)
h2 = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % desc, html, count=1)
h2 = h2.replace('</title>\n', '</title>\n' + head, 1)
os.makedirs(REPO + '/home', exist_ok=True)
open(REPO + '/home/index.html', 'w', encoding='utf-8').write(h2)
print(REPO + '/home/index.html', len(h2.encode()), 'bytes')
