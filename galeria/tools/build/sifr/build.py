#!/usr/bin/env python3
"""Gera apps/sifr.html (Sifr — O Homem que Calculava) a partir de template.html + content.py.

Uso: python3 tools/build/sifr/build.py apps/sifr.html
Depois: python3 tools/tema.py apps/sifr.html && python3 tools/galeria.py

content.py guarda todo o texto em PT/EN/ES. É texto original escrito para o galer.ia (resumos, desafios recontados,
comentários): não reproduz o livro de Malba Tahan (1938, ainda protegido) nem o manual do professor da Record (2018),
que serviu de referência para a seção Sala de aula.
"""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from content import DATA

def main(dst):
    tpl = open(os.path.join(AQUI, "template.html"), encoding="utf-8").read()
    assert tpl.count("/*__OBRA__*/null") == 1
    js = json.dumps(DATA, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    open(dst, "w", encoding="utf-8").write(tpl.replace("/*__OBRA__*/null", js))
    print(dst, os.path.getsize(dst))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "apps/sifr.html")
