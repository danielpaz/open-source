#!/usr/bin/env python3
"""Rodapé .Micro: acrescenta o link "Todas as aulas" (/learn/<idioma>/) ao lado de "Todos os N cursos",
para as páginas indexáveis de /learn/ (tools/build_learn.py) ganharem links internos. Idempotente.
Uso: python3 tools/patch_foot_learn.py"""
import glob, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OLD = '''(FILE ? "" : ' <a class="mf-a" href="/portal/">' + esc(t.all) + "</a>")'''
NEW = '''(FILE ? "" : ' <a class="mf-a" href="/portal/">' + esc(t.all) + '</a> <a class="mf-a" href="/learn/' + (l === "pt" || l === "es" ? l : "en") + '/">' + esc(t.learn) + "</a>")'''
TX = [(r'(all: "All \d+ courses")( \})', r'\1, learn: "All lessons"\2'),
      (r'(all: "Todos os \d+ cursos")( \})', r'\1, learn: "Todas as aulas"\2'),
      (r'(all: "Todos los \d+ cursos")( \})', r'\1, learn: "Todas las clases"\2')]
n = 0
for f in sorted(glob.glob('*/index.html')):
    s = open(f, encoding='utf-8').read()
    if 'data-micro-foot' not in s or NEW in s: continue
    o = s
    s = s.replace(OLD, NEW)
    for a, b in TX: s = re.sub(a, b, s, count=1)
    assert NEW in s and 'learn: "Todas las clases"' in s, f
    open(f, 'w', encoding='utf-8').write(s); n += 1
print(n, 'rodapés com o link de /learn/')
