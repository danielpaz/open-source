#!/usr/bin/env python3
"""Rodapé da família .Micro, v4 (2026-11-27): volta ao MicroLearn mais visível.
- Botão "MicroLearn · seus cursos e progresso" (logo de 4 quadrados) leva ao painel https://app.microlearn.website/
- Link secundário "Todos os N cursos" para o catálogo (/portal/)
- Ladrilhos apontam para /<id>/ (sem o redirecionamento /id -> /id/)
Idempotente. Uso: python3 tools/patch_foot.py"""
import glob, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

TX_OLD = re.compile(r'en: \{ part: "Part of", more: "Keep exploring", n: "(\d+) platforms", nav: "MicroLearn platforms" \},\n'
                    r'    pt: \{ part: "Parte do", more: "Continue explorando", n: "\d+ plataformas", nav: "Plataformas do MicroLearn" \},\n'
                    r'    es: \{ part: "Parte de", more: "Sigue explorando", n: "\d+ plataformas", nav: "Plataformas de MicroLearn" \}')
def tx(n):
    return ('en: { part: "Part of", more: "Keep exploring", n: "%s platforms", nav: "MicroLearn platforms", home: "Your courses and progress", all: "All %s courses" },\n'
            '    pt: { part: "Parte do", more: "Continue explorando", n: "%s plataformas", nav: "Plataformas do MicroLearn", home: "Seus cursos e progresso", all: "Todos os %s cursos" },\n'
            '    es: { part: "Parte de", more: "Sigue explorando", n: "%s plataformas", nav: "Plataformas de MicroLearn", home: "Tus cursos y progreso", all: "Todos los %s cursos" }') % (n, n, n, n, n, n)
TX_V4 = re.compile(r'en: \{ part: "Part of", more: "Keep exploring", n: "(\d+) platforms".*?all: "Todos los \d+ cursos" \}', re.S)

OLD_PART = ''''<span class="mf-part"><span class="mf-t">' + esc(t.part) + '</span> <a class="mf-a" href="' + HREF + '">MicroLearn.website</a> · ' + esc(t.n) + "</span></div>" +'''
NEW_PART = ''''<span class="mf-part"><a class="mf-home" href="' + HREF + '" aria-label="MicroLearn · ' + esc(t.home) + '"><span class="mf-logo" aria-hidden="true"><i style="background:#D9480F"></i><i style="background:#7048E8"></i><i style="background:#2B8A3E"></i><i style="background:#2B44E0"></i></span><b>MicroLearn</b><span class="mf-ht">' + esc(t.home) + '</span></a>' + (FILE ? "" : ' <a class="mf-a" href="/portal/">' + esc(t.all) + "</a>") + "</span></div>" +'''
OLD_LINK = 'function link(id) { return FILE ? BY[id][3] + ".Micro.html" : "/" + id; }'
NEW_LINK = 'function link(id) { return FILE ? BY[id][3] + ".Micro.html" : "/" + id + "/"; }'
OLD_HREF = 'var HREF = FILE ? "microlearn.website.html" : "/";'
NEW_HREF = 'var HREF = FILE ? "microlearn.website.html" : "https://app.microlearn.website/";'
CSS_ANCHOR = '".mf-cat,.mf-part{opacity:.82}.mf-cat b{font-weight:600}" +'
CSS_NEW = ('".mf-cat{opacity:.82}.mf-part{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 14px}.mf-cat b{font-weight:600}" +\n'
           '    ".mf-line a.mf-home{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);color:inherit!important;text-decoration:none!important;line-height:1.2}" +\n'
           '    ".mf-line a.mf-home:hover,.mf-line a.mf-home:focus-visible{border-color:var(--mf-acc,currentColor);background:color-mix(in srgb,var(--mf-acc,currentColor) 8%,transparent)}" +\n'
           '    ".mf-home b{font-weight:700}.mf-ht{opacity:.75}.mf-logo{display:grid;grid-template-columns:7px 7px;gap:2px;flex:none}.mf-logo i{display:block;width:7px;height:7px;border-radius:2px}" +')

n = 0
for f in sorted(glob.glob('*/index.html')):
    s = open(f, encoding='utf-8').read()
    if 'data-micro-foot' not in s: continue
    o = s
    m = TX_OLD.search(s)
    if m: s = s[:m.start()] + tx(m.group(1)) + s[m.end():]
    s = s.replace(OLD_PART, NEW_PART).replace(OLD_LINK, NEW_LINK).replace(OLD_HREF, NEW_HREF)
    if '.mf-home b{' not in s: s = s.replace(CSS_ANCHOR, CSS_NEW, 1)
    assert NEW_PART in s and '.mf-home b{' in s and NEW_LINK in s, f
    if s != o: open(f, 'w', encoding='utf-8').write(s); n += 1
print(n, 'rodapés atualizados')
