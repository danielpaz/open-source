# SEO do app (app.microlearn.website): as páginas dos cursos têm HTML próprio e passam a ser as canônicas.
# - canonical, og:url, hreflang e JSON-LD apontam para https://app.microlearn.website/<curso>/
# - robots.txt libera os cursos, o portal, a página inicial, privacidade e termos
# - sitemap.xml lista essas URLs
# Idempotente. Uso: python3 tools/seo_app.py
import re, os, datetime, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = 'https://app.microlearn.website/'
COURSES = sorted(d for d in os.listdir(ROOT) if os.path.isfile(os.path.join(ROOT, d, 'index.html')) and 'data-micro-cert' in open(os.path.join(ROOT, d, 'index.html'), encoding='utf-8').read())  # cursos = pastas com o módulo da prova certificada

def fix(d):
    p = os.path.join(ROOT, d, 'index.html'); s = open(p).read(); o = s
    old = 'https://www.microlearn.website/%s/' % d; new = APP + d + '/'
    tag = lambda m: m.group(0).replace(old, new)
    s = re.sub(r'<link\b[^>]*>', tag, s)
    s = re.sub(r'<meta\b[^>]*>', tag, s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', tag, s, flags=re.S)
    if d == 'ai2':  # a URL canônica que o JS grava segue o endereço real da página
        s = s.replace("const SITE='AI2.Micro.html';", "const SITE=(/^https?:$/.test(location.protocol)?location.origin+location.pathname:'AI2.Micro.html');")
    if s != o: open(p, 'w').write(s)
    return s.count(new)

def head_canon(path, url):
    p = os.path.join(ROOT, path); s = open(p).read()
    if 'rel="canonical"' in s: return
    s = s.replace('</title>', '</title>\n<link rel="canonical" href="%s">' % url, 1)
    open(p, 'w').write(s)

for d in COURSES: print(d, fix(d))
head_canon('index.html', APP)
head_canon('portal/index.html', APP + 'portal/')

open(os.path.join(ROOT, 'robots.txt'), 'w').write('''User-agent: *
Allow: /
Disallow: /gs/
Disallow: /install/
Disallow: /tools/
Disallow: /marketplace/
Disallow: /verify/
Disallow: /prefs.html
Disallow: /ai2.micro.html

Sitemap: https://app.microlearn.website/sitemap.xml
''')
today = datetime.date.today().isoformat()
urls = [APP + 'home/', APP + 'portal/'] + [APP + d + '/' for d in COURSES] + [APP + 'privacy/', APP + 'terms/']
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join('  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n' % (u, today) for u in urls) + '</urlset>\n')
print(len(urls), 'URLs no sitemap')
