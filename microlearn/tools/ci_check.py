# Verificações do CI (GitHub Actions) antes de publicar no Cloudflare Pages.
# Uso: python3 tools/ci_check.py   (sai com código 1 se algo falhar)
import os, re, sys, json, xml.etree.ElementTree as ET
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COURSES = sorted(d for d in os.listdir(ROOT) if os.path.isfile(os.path.join(ROOT, d, 'index.html')) and 'data-micro-cert' in open(os.path.join(ROOT, d, 'index.html'), encoding='utf-8').read())  # cursos = pastas com o módulo da prova certificada
PAGES = ['index.html', 'progress/index.html', 'portal/index.html', 'privacy/index.html', 'terms/index.html', 'verify/index.html', 'install/index.html', '404.html'] + ['%s/index.html' % c for c in COURSES]
erros = []
def falha(m): erros.append(m); print('ERRO:', m)

# 1. Segredos e gabaritos nunca entram no repositório
SEGREDOS = [r'sk_live_[0-9A-Za-z]{16,}', r'rk_live_[0-9A-Za-z]{16,}', r'sk_test_[0-9A-Za-z]{16,}', r'whsec_[0-9A-Za-z]{16,}',
            r'-----BEGIN (RSA |EC )?PRIVATE KEY-----', r'AIza[0-9A-Za-z_\-]{35}', r'ghp_[0-9A-Za-z]{30,}']
PROIBIDOS = re.compile(r'(^|/)(Bank(\.new)?\.gs|xbank\.csv|[a-z]+_content\.py|new_[a-z0-9]+\.py)$')
for d, _, fs in os.walk(ROOT):
    if '/.git' in d or '/node_modules' in d: continue
    for f in fs:
        p = os.path.join(d, f); rel = os.path.relpath(p, ROOT)
        if PROIBIDOS.search(rel): falha('arquivo proibido no repositório: ' + rel)
        if os.path.getsize(p) > 25_000_000: falha('arquivo grande demais para o Cloudflare Pages (25 MiB): ' + rel)
        if not f.endswith(('.html', '.js', '.py', '.gs', '.json', '.md', '.txt', '.xml', '.yml', '.css')): continue
        s = open(p, errors='ignore').read()
        for pat in SEGREDOS:
            if re.search(pat, s): falha('possível segredo (%s) em %s' % (pat[:12], rel))

# 2. Páginas existem e têm o básico
for rel in PAGES:
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p): falha('página faltando: ' + rel); continue
    s = open(p).read()
    if not re.search(r'<title>[^<]+</title>', s): falha('sem <title>: ' + rel)
for c in COURSES:
    s = open(os.path.join(ROOT, c, 'index.html')).read()
    if 'rel="canonical" href="https://app.microlearn.website/%s/"' % c not in s: falha('canonical errado em %s/' % c)
    if 'data-mc="drive"' not in s: falha('módulo do certificado (botão Drive) faltando em %s/' % c)
    if '<script data-micro-prefs>' not in s: falha('idioma/tema compartilhado (data-micro-prefs) faltando em %s/ — rode tools/patch_prefs.py' % c)
    if not re.search(r'<meta name="description" content="[^"]{40,}"', s): falha('meta description curta ou ausente em %s/' % c)
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: json.loads(m.group(1))
        except Exception as e: falha('JSON-LD inválido em %s/: %s' % (c, e))

# 3. robots.txt e sitemap.xml
rb = open(os.path.join(ROOT, 'robots.txt')).read()
if 'Disallow: /\n' in rb: falha('robots.txt bloqueia o site inteiro')
if 'Sitemap: https://app.microlearn.website/sitemap.xml' not in rb: falha('robots.txt sem a linha Sitemap')
try:
    urls = [e.text for e in ET.parse(os.path.join(ROOT, 'sitemap.xml')).getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    for c in COURSES:
        if 'https://app.microlearn.website/%s/' % c not in urls: falha('curso fora do sitemap: ' + c)
except Exception as e: falha('sitemap.xml inválido: %s' % e)

# 4. Meu progresso e registro de atividade em dia com a lista de cursos; idioma/tema compartilhados em todas as páginas
import subprocess
for cmd, msg in ((['tools/build_progress.py', '--check'], 'progress/ ou data-micro-activity desatualizado — rode tools/build_progress.py'),
                 (['tools/patch_prefs.py', '--check'], 'página sem data-micro-prefs — rode tools/patch_prefs.py')):
    r = subprocess.run([sys.executable, os.path.join(ROOT, cmd[0])] + cmd[1:], capture_output=True, text=True)
    if r.returncode: falha(msg + ': ' + r.stdout.strip()[-200:])

print('ok' if not erros else '%d erro(s)' % len(erros))
sys.exit(1 if erros else 0)
