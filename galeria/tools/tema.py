#!/usr/bin/env python3
"""Aplica a estética temática de um app do acervo.

Cada app pode ter um arquivo tools/temas/<app>.css. Linhas `@fonte <pacote> "<Família>" <peso> [italic] [+ext];` (+ext acrescenta o subconjunto latin-ext)
viram @font-face com WOFF2 embutido (ver fontes.py); o resto é CSS comum, injetado no fim do primeiro <style>
entre os marcadores /* tema:inicio */ e /* tema:fim */ (reaplicar substitui o bloco anterior).
Uso: python3 tools/tema.py apps/anjos.html [mais apps...]   (o nome do tema é o nome do arquivo)
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontes import face

AQUI = os.path.dirname(os.path.abspath(__file__))
INI, FIM = "/* tema:inicio */", "/* tema:fim */"

def bloco(nome):
    css = open(os.path.join(AQUI, "temas", nome + ".css"), encoding="utf-8").read()
    def f(m):
        est = m.group(4) or "normal"
        subs = ("latin", "latin-ext") if m.group(5) else ("latin",)
        return face(m.group(1), m.group(2), int(m.group(3)), est, subs)
    css = re.sub(r'@fonte\s+(\S+)\s+"([^"]+)"\s+(\d+)(?:\s+(italic))?(\s+\+ext)?\s*;', f, css)
    return f"{INI}\n/* Fontes: SIL Open Font License 1.1 */\n{css.strip()}\n{FIM}"

def aplicar(path):
    nome = os.path.splitext(os.path.basename(path))[0]
    s = open(path, encoding="utf-8").read()
    s = re.sub(re.escape(INI) + r".*?" + re.escape(FIM) + r"\n?", "", s, flags=re.S)
    i = s.index("</style>")
    s = s[:i] + bloco(nome) + "\n" + s[i:]
    open(path, "w", encoding="utf-8").write(s)
    print(nome, len(s.encode()))

if __name__ == "__main__":
    for p in sys.argv[1:]: aplicar(p)
