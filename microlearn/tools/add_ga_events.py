"""Insere (ou atualiza) o script de eventos GA4 <script data-micro-ga-ev> logo depois da tag <script data-micro-ga>
em todas as páginas do app que já têm a tag. Fonte: tools/ga_events.js. Idempotente.
Uso (na raiz do repositório): python3 tools/add_ga_events.py   · rodar também depois de tools/add_ga.py em plataformas novas."""
import glob, re
code = open('tools/ga_events.js', encoding='utf-8').read().strip()
block = '<script data-micro-ga-ev>\n' + code + '\n</script>'
n = 0
for f in sorted(glob.glob('index.html') + glob.glob('*/index.html')):
    if f.startswith('gs/'): continue
    s = open(f, encoding='utf-8').read()
    if 'data-micro-ga>' not in s: continue
    if '<script data-micro-ga-ev>' in s:
        s2 = re.sub(r'<script data-micro-ga-ev>\n.*?\n</script>', lambda _: block, s, count=1, flags=re.S)
    else:
        m = re.search(r'<script data-micro-ga>.*?</script>', s, re.S); assert m, f
        s2 = s[:m.end()] + block + s[m.end():]
    if s2 != s: open(f, 'w', encoding='utf-8').write(s2); n += 1
print(n, 'files updated')
