#!/usr/bin/env python3
"""Avisa Bing, Yandex e outros buscadores do IndexNow sobre páginas novas ou alteradas.
Uso no CI (depois da publicação): python3 tools/indexnow.py <commit anterior> <commit atual>
Sem argumentos, envia todas as URLs do sitemap (para a primeira vez)."""
import json, os, re, subprocess, sys, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOST = 'app.microlearn.website'
KEY = next(f[:-4] for f in os.listdir(ROOT) if re.fullmatch(r'[0-9a-f]{32}\.txt', f))
sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
known = re.findall(r'<loc>(https://%s/[^<]*)</loc>' % re.escape(HOST), sm)
if len(sys.argv) == 3:
    names = subprocess.run(['git', 'diff', '--name-only', sys.argv[1], sys.argv[2]], cwd=ROOT, capture_output=True, text=True).stdout.split()
    paths = {'https://%s/%s' % (HOST, n[:-len('index.html')]) for n in names if n.endswith('index.html')}
    urls = [u for u in known if u in paths]
else:
    urls = known
if not urls:
    print('IndexNow: nada para enviar'); sys.exit(0)
for i in range(0, len(urls), 10000):
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': 'https://%s/%s.txt' % (HOST, KEY), 'urlList': urls[i:i + 10000]}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: print('IndexNow:', r.status, len(urls[i:i + 10000]), 'URLs')
    except urllib.error.HTTPError as e:
        print('IndexNow: HTTP', e.code, e.read()[:200]); sys.exit(0 if e.code in (200, 202) else 1)
