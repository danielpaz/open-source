# Shared theme and language (.Micro standard 2026-11-15) on every page of the app.
# Copies the canonical <script data-micro-prefs> block from sys/index.html into every page that does not have it yet
# (or has an older copy), as the last script before </body>. Idempotent.
#   python3 tools/patch_prefs.py [--check]
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {'gs', 'install', 'tools', 'src', 'node_modules', 'learn'}  # learn/: páginas estáticas de SEO (tools/build_learn.py)
PAT = re.compile(r'<script data-micro-prefs>.*?</script>\n?', re.S)

src = open(os.path.join(ROOT, 'sys', 'index.html'), encoding='utf-8').read()
m = PAT.search(src)
assert m, 'canonical block not found in sys/index.html'
BLOCK = m.group(0).rstrip('\n') + '\n'

pages = [os.path.join(ROOT, 'index.html')]
for d in sorted(os.listdir(ROOT)):
    f = os.path.join(ROOT, d, 'index.html')
    if d not in SKIP and os.path.isfile(f):
        pages.append(f)

check = '--check' in sys.argv
bad = []
for f in pages:
    s = open(f, encoding='utf-8').read()
    old = PAT.search(s)
    if old and old.group(0).rstrip('\n') + '\n' == BLOCK:
        continue
    if check:
        bad.append(os.path.relpath(f, ROOT)); continue
    s = PAT.sub('', s)
    i = s.lower().rfind('</body>')
    assert i >= 0, f
    s = s[:i] + BLOCK + s[i:]
    open(f, 'w', encoding='utf-8').write(s)
    print('patched', os.path.relpath(f, ROOT))
if check:
    print('missing prefs block:', bad or 'none'); sys.exit(1 if bad else 0)
