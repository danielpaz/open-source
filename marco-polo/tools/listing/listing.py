import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Textos da listagem no Marketplace (EN/PT/ES), justificativas dos escopos e roteiro do vídeo.
# Gera addon/listagem/LISTAGEM.md e confere os limites do Google (nome ≤ 50, curta ≤ 200, detalhada < 16.000).
import os
OUT = LISTING
NAME = 'Marco Polo Gantt'   # precisa ser igual ao nome do app na tela de consentimento OAuth
L = {
 'en': dict(lang='English (default)',
  short='Gantt charts, milestones, critical path and executive roadmaps inside Google Sheets™. Each spreadsheet is a portfolio and each tab a project.',
  long='''Plan and track projects without leaving Google Sheets™. Marco Polo turns any spreadsheet into a project portfolio with interactive Gantt charts, milestones, dependencies, the critical path and an executive roadmap ready for leadership.

HOW IT WORKS
• Open any spreadsheet and choose Extensions > Marco Polo Gantt > Open Marco Polo.
• The spreadsheet becomes your portfolio, and each project is saved in its own tab, one row per task.
• Edit in Marco Polo or directly in the tab. Share the spreadsheet to share the portfolio.

GANTT CHART
• Drag bars to change dates or resize them to change duration.
• Parent tasks and subtasks with automatic WBS numbering (1, 1.1, 1.1.1…).
• An owner for each task, shown in the grid and next to the bar.
• Day, week and month scales, a "today" line and task colors.

DEPENDENCIES, CRITICAL PATH AND MILESTONES
• Finish-to-start dependencies with automatic rescheduling.
• Critical path and slack for every task.
• Milestones shown as diamonds in the schedule and on the roadmap.

EXECUTIVE ROADMAP
• A presentation-ready summary written automatically: status, completion, finish date, items at risk and the next milestone.
• Phases by quarter with traffic-light status.
• Edit titles, text, visibility and order before exporting, without changing the schedule.
• Export as a PNG image for slides and reports.

PORTFOLIO
• Every project in the spreadsheet side by side, with status, progress and a common timeline.
• A portfolio roadmap that brings all projects together.

ALSO
• PNG and CSV export and CSV import.
• Undo and redo, keyboard shortcuts and a built-in step-by-step user guide.
• English, Portuguese and Spanish, with light and dark themes.

PRIVACY
Marco Polo only accesses the spreadsheet where you open it. Your data stays in your Google account and is never sent to external servers.

Website: https://www.marcopolo.website/sheets
Support: marcopolo.website@proton.me

Google Sheets™ is a trademark of Google LLC.'''),
 'pt': dict(lang='Português (Brasil)',
  short='Gráfico de Gantt, marcos, caminho crítico e roadmaps executivos dentro do Google Sheets™. Cada planilha é um portfólio e cada aba, um projeto.',
  long='''Planeje e acompanhe projetos sem sair do Google Sheets™. O Marco Polo transforma qualquer planilha num portfólio de projetos com gráfico de Gantt interativo, marcos, dependências, caminho crítico e um roadmap executivo pronto para a liderança.

COMO FUNCIONA
• Abra qualquer planilha e escolha Extensões > Marco Polo Gantt > Abrir o Marco Polo.
• A planilha vira o seu portfólio, e cada projeto fica salvo na sua própria aba, uma linha por tarefa.
• Edite no Marco Polo ou direto na aba. Compartilhe a planilha para compartilhar o portfólio.

GRÁFICO DE GANTT
• Arraste as barras para mudar datas ou estique para mudar a duração.
• Tarefas-mãe e subtarefas com numeração EAP automática (1, 1.1, 1.1.1…).
• Um responsável por tarefa, mostrado na grade e ao lado da barra.
• Escalas de dia, semana e mês, linha de "hoje" e cores por tarefa.

DEPENDÊNCIAS, CAMINHO CRÍTICO E MARCOS
• Dependências término-início com reprogramação automática.
• Caminho crítico e folga de cada tarefa.
• Marcos como losangos no cronograma e no roadmap.

ROADMAP EXECUTIVO
• Um resumo pronto para apresentar, escrito automaticamente: situação, conclusão, término, itens em risco e próximo marco.
• Fases por trimestre com situação em semáforo.
• Edite títulos, texto, visibilidade e ordem antes de exportar, sem mudar o cronograma.
• Exporte como imagem PNG para slides e relatórios.

PORTFÓLIO
• Todos os projetos da planilha lado a lado, com situação, andamento e uma linha do tempo comum.
• Um roadmap do portfólio que reúne todos os projetos.

E MAIS
• Exportação em PNG e CSV e importação de CSV.
• Desfazer e refazer, atalhos de teclado e um guia do usuário passo a passo integrado.
• Inglês, português e espanhol, com tema claro e escuro.

PRIVACIDADE
O Marco Polo acessa apenas a planilha em que você o abre. Seus dados ficam na sua conta Google e nunca são enviados a servidores externos.

Site: https://www.marcopolo.website/sheets
Suporte: marcopolo.website@proton.me

Google Sheets™ é uma marca comercial da Google LLC.'''),
 'es': dict(lang='Español',
  short='Diagramas de Gantt, hitos, ruta crítica y roadmaps ejecutivos dentro de Google Sheets™. Cada hoja de cálculo es un portafolio y cada pestaña, un proyecto.',
  long='''Planifica y sigue proyectos sin salir de Google Sheets™. Marco Polo convierte cualquier hoja de cálculo en un portafolio de proyectos con diagrama de Gantt interactivo, hitos, dependencias, ruta crítica y un roadmap ejecutivo listo para la dirección.

CÓMO FUNCIONA
• Abre cualquier hoja de cálculo y elige Extensiones > Marco Polo Gantt > Abrir Marco Polo.
• La hoja se convierte en tu portafolio, y cada proyecto se guarda en su propia pestaña, una fila por tarea.
• Edita en Marco Polo o directamente en la pestaña. Comparte la hoja para compartir el portafolio.

DIAGRAMA DE GANTT
• Arrastra las barras para cambiar fechas o estíralas para cambiar la duración.
• Tareas madre y subtareas con numeración EDT automática (1, 1.1, 1.1.1…).
• Un responsable por tarea, visible en la grilla y junto a la barra.
• Escalas de día, semana y mes, línea de "hoy" y colores por tarea.

DEPENDENCIAS, RUTA CRÍTICA E HITOS
• Dependencias fin-inicio con reprogramación automática.
• Ruta crítica y holgura de cada tarea.
• Hitos como rombos en el cronograma y en el roadmap.

ROADMAP EJECUTIVO
• Un resumen listo para presentar, escrito automáticamente: estado, avance, fin, elementos en riesgo y próximo hito.
• Fases por trimestre con estado tipo semáforo.
• Edita títulos, texto, visibilidad y orden antes de exportar, sin cambiar el cronograma.
• Exporta como imagen PNG para presentaciones e informes.

PORTAFOLIO
• Todos los proyectos de la hoja uno al lado del otro, con estado, avance y una línea de tiempo común.
• Un roadmap del portafolio que reúne todos los proyectos.

ADEMÁS
• Exportación en PNG y CSV e importación de CSV.
• Deshacer y rehacer, atajos de teclado y una guía del usuario paso a paso integrada.
• Inglés, portugués y español, con tema claro y oscuro.

PRIVACIDAD
Marco Polo solo accede a la hoja de cálculo donde lo abres. Tus datos quedan en tu cuenta de Google y nunca se envían a servidores externos.

Sitio: https://www.marcopolo.website/sheets
Soporte: marcopolo.website@proton.me

Google Sheets™ es una marca comercial de Google LLC.''')}

SCOPES = [
 ('https://www.googleapis.com/auth/spreadsheets.currentonly',
  'Read and write the project tabs that Marco Polo creates in the spreadsheet where the user opened the add-on (one row per task: name, dates, progress, dependencies, color, milestone), and read and rename the spreadsheet title, which is shown as the portfolio name. This is the narrowest Sheets scope: the add-on cannot open any other file. The full spreadsheets or drive scopes are not needed because all data lives in the current spreadsheet.'),
 ('https://www.googleapis.com/auth/script.container.ui',
  'Show the Marco Polo interface (Gantt chart, roadmap and portfolio views) in a dialog inside Google Sheets, opened from Extensions > Marco Polo Gantt. The add-on has no other user interface, so it cannot work without this scope.')]

VIDEO = [
 'Configure a conta de teste e o navegador em inglês (a revisão exige o vídeo em inglês).',
 'Mostre a barra de endereço com o nome e o ID do projeto do Google Cloud por 2 a 3 segundos (o revisor confere se é o mesmo projeto enviado).',
 'Em uma planilha nova, abra Extensions > Marco Polo Gantt > Open Marco Polo. Mostre a tela de consentimento inteira, com o nome "Marco Polo Gantt" e as duas permissões, e clique em Allow.',
 'spreadsheets.currentonly: clique em Create sample project, depois feche o diálogo e mostre a nova aba criada na planilha, com uma linha por tarefa. Edite uma célula (por exemplo o nome de uma tarefa), reabra o Marco Polo e mostre a mudança. Renomeie o projeto e mostre a aba renomeada.',
 'script.container.ui: navegue pelo diálogo: Gantt, arraste uma barra, crie um marco, abra o roadmap executivo e o roadmap do portfólio.',
 'Mostre o link da política de privacidade no rodapé da barra lateral do Marco Polo e na página https://www.marcopolo.website/sheets.',
 'Duração sugerida: 2 a 4 minutos. Publique no YouTube como "Não listado" e cole o link no pedido de verificação.']


# dica exibida logo depois da instalação (campo "Post-install tip" da Store Listing)
TIP = {
 'en': ('English', 'Marco Polo is ready. Open any spreadsheet and choose Extensions > Marco Polo Gantt > Open Marco Polo. Click "Create sample project" to explore, or "New project" to start your own: each project is saved in its own tab. Need help? Click ? in the app or visit www.marcopolo.website/support'),
 'pt': ('Português (Brasil)', 'O Marco Polo está pronto. Abra qualquer planilha e escolha Extensões > Marco Polo Gantt > Abrir o Marco Polo. Clique em "Criar projeto de exemplo" para conhecer, ou em "Novo projeto" para começar o seu: cada projeto fica salvo numa aba própria. Precisa de ajuda? Clique em ? no app ou acesse www.marcopolo.website/support'),
 'es': ('Español', 'Marco Polo está listo. Abre cualquier hoja de cálculo y elige Extensiones > Marco Polo Gantt > Abrir Marco Polo. Haz clic en "Crear proyecto de ejemplo" para conocerlo, o en "Nuevo proyecto" para empezar el tuyo: cada proyecto se guarda en su propia pestaña. ¿Necesitas ayuda? Haz clic en ? en la app o visita www.marcopolo.website/support')}

def check():
    assert len(NAME) <= 50
    for k, v in L.items():
        assert len(v['short']) <= 200, (k, len(v['short']))
        assert len(v['long']) < 16000, (k, len(v['long']))

def md():
    out = [f'# Listagem no Google Workspace Marketplace — {NAME}\n',
           'Copie cada campo para a página **Store Listing** do Google Workspace Marketplace SDK. Cadastre os três idiomas em **App details > Language**.\n',
           f'- **Application name** (todos os idiomas): `{NAME}` — {len(NAME)} caracteres. Precisa ser idêntico ao nome do app na tela de consentimento OAuth e não pode conter "Google".',
           '- **Category:** Project management (se não aparecer, use Productivity).',
           '- **Pricing:** Free.\n']
    for k, v in L.items():
        out += [f'## {v["lang"]}\n', f'**Short description** ({len(v["short"])}/200 caracteres)\n', '```text\n' + v['short'] + '\n```\n',
                f'**Detailed description** ({len(v["long"])}/16.000 caracteres)\n', '```text\n' + v['long'] + '\n```\n']
    out += ['## Post-install tip\n', 'Aparece para quem acaba de instalar. Cadastre um por idioma.\n']
    for k, (lg, txt) in TIP.items(): out += [f'**{lg}** ({len(txt)} caracteres)\n', '```text\n' + txt + '\n```\n']
    out += ['## Imagens\n',
            '| Campo | Arquivo | Tamanho |', '|---|---|---|',
            '| Application icon (32) | `icons/icon-32.png` | 32×32 |', '| Application icon (48) | `icons/icon-48.png` | 48×48 |',
            '| Application icon (96) | `icons/icon-96.png` | 96×96 |', '| Application icon (128) | `icons/icon-128.png` | 128×128 |',
            '| Application card banner | `card-banner-220x140.png` | 220×140 |',
            '| Screenshots (até 10 por idioma) | `screenshots/0N-*-en.png`, `-pt.png`, `-es.png` | 2560×1600 |',
            '| Logo da tela de consentimento OAuth | `icons/oauth-logo-120.png` | 120×120 |\n',
            'Ordem sugerida das capturas: 00 destaque (capa da listagem), 01 Gantt, 02 roadmap, 03 editor do roadmap, 04 portfólio, 05 roadmap do portfólio, 06 tema escuro. Depois de instalar o complemento, vale acrescentar uma captura real do Google Sheets mostrando a aba do projeto e o menu Extensões.\n',
            '## Links de suporte\n',
            '| Campo | URL |', '|---|---|',
            '| Terms of service | https://www.marcopolo.website/terms |', '| Privacy policy | https://www.marcopolo.website/privacy |',
            '| Support | https://www.marcopolo.website/support |', '| Help URL (Editor add-on) | https://www.marcopolo.website/support |',
            '| Report issue URL (Editor add-on) | https://www.marcopolo.website/support |', '| Application website / homepage OAuth | https://www.marcopolo.website/sheets |\n',
            '## Justificativa dos escopos (pedido de verificação OAuth, em inglês)\n']
    for s, j in SCOPES: out += [f'**`{s}`**\n', '```text\n' + j + '\n```\n']
    out += ['## Roteiro do vídeo de demonstração\n'] + [f'{i}. {x}' for i, x in enumerate(VIDEO, 1)]
    open(os.path.join(OUT, 'LISTAGEM.md'), 'w').write('\n'.join(out) + '\n')

check(); md()
print({k: (len(v['short']), len(v['long'])) for k, v in L.items()}, len(NAME))
