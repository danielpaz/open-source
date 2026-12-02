#!/usr/bin/env python3
"""Monta uma cópia limpa do acervo para o repositório PÚBLICO (sem histórico do git).

Uso: python3 tools/snapshot_publico.py <pasta-destino>
Depois: cd <pasta-destino> && git init && git add . && git commit && git push para o repo público.

RETIDOS lista os apps cujo conteúdo depende de texto de terceiros com direitos ainda não verificados.
Tire um app da lista quando os direitos estiverem claros (ou o conteúdo for reescrito).
"""
import shutil, sys, pathlib

RETIDOS = {
    "a-mim-mesmo.html",        # tradução brasileira das Meditações (direitos do tradutor)
    "novenario.html",          # textos do "Compendio de Novenas" (PDF, editora/direitos não identificados)
    "santoral.html",           # 365 verbetes vindos de um .docx (origem não identificada)
    "ronin.html",              # regras e tabelas do RPG de Tiago Junges (Coisinha Verde, 2019)
    "mahalilah.html",          # segue o manual do jogador de Beto Mancini
    "mindset-hill.html",       # Think and Grow Rich (1937) — domínio público incerto fora dos EUA
    "enoch.html",              # "Standard English Version" — licença da tradução a confirmar
    "imitacao-de-cristo.html", # tradução usada não identificada
}
# Arquivos internos que não vão para o público
FORA = {".git", "dist", "__pycache__", "publicado.json"}

def main(dest):
    raiz = pathlib.Path(__file__).resolve().parent.parent
    dest = pathlib.Path(dest).resolve()
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"{dest} não está vazio")
    def ignorar(pasta, nomes):
        p = pathlib.Path(pasta)
        out = {n for n in nomes if n in FORA}
        if p.name == "apps" and p.parent == raiz:
            out |= {n for n in nomes if n in RETIDOS}
        return out
    shutil.copytree(raiz, dest, ignore=ignorar, dirs_exist_ok=True)
    print(f"Cópia pública em {dest}: {len(list((dest/'apps').glob('*.html')))} apps; retidos: {len(RETIDOS)}")
    print("Atenção: o index.html ainda lista os apps retidos (os links apontam para o site, que continua no ar).")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
