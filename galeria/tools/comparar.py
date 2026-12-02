#!/usr/bin/env python3
"""Compara o repositório com o que está publicado no Google Sites.

1. Recalcula o sha256 de cada arquivo listado em sites.json e atualiza o manifesto
   (use depois de editar qualquer app ou o index.html).
2. Se existir tools/publicado.json (saída de tools/verificar-sites.js), lista as
   páginas cujo conteúdo publicado difere do repositório — ou seja, o que falta publicar.

Uso: python3 tools/comparar.py
"""
import hashlib
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
manifesto_path = RAIZ / "sites.json"
manifesto = json.loads(manifesto_path.read_text(encoding="utf-8"))

alterados = []
for pag in manifesto["paginas"]:
    novo = hashlib.sha256((RAIZ / pag["arquivo"]).read_bytes()).hexdigest()
    if novo != pag["sha256"]:
        alterados.append(pag["arquivo"])
        pag["sha256"] = novo
manifesto_path.write_text(json.dumps(manifesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Manifesto atualizado." if alterados else "Manifesto já estava em dia.")
for a in alterados:
    print("  alterado desde o último manifesto:", a)

publicado_path = RAIZ / "tools" / "publicado.json"
if publicado_path.exists():
    publicado = json.loads(publicado_path.read_text(encoding="utf-8"))
    pendentes = [p for p in manifesto["paginas"] if publicado.get(p["caminho"]) != p["sha256"]]
    if pendentes:
        print("\nA publicar no Google Sites (repositório ≠ site):")
        for p in pendentes:
            print(f"  {p['caminho']:<14} {p['titulo_no_sites']:<36} ← {p['arquivo']}")
    else:
        print("\nSite e repositório idênticos.")
