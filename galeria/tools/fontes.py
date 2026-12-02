#!/usr/bin/env python3
"""Gera blocos @font-face com WOFF2 embutido (base64) a partir dos pacotes @fontsource do npm.

Uso como módulo:  from fontes import face
  face("cinzel", "Cinzel", 600)                 -> @font-face do subconjunto latino
  face("eb-garamond", "EB Garamond", 400, "italic")
Os pacotes são baixados com `npm pack @fontsource/<nome>` para FONTS_DIR (padrão /tmp/fonts).
Licença das fontes: SIL Open Font License 1.1 (Google Fonts via Fontsource).
"""
import base64, glob, os, subprocess, tarfile

FONTS_DIR = os.environ.get("FONTS_DIR", "/tmp/fonts")

def _pkgdir(nome):
    hits = glob.glob(os.path.join(FONTS_DIR, f"fontsource-{nome}-[0-9]*", "package"))
    if hits: return hits[0]
    os.makedirs(FONTS_DIR, exist_ok=True)
    tgz = subprocess.check_output(["npm", "pack", f"@fontsource/{nome}"], cwd=FONTS_DIR, text=True).strip().splitlines()[-1]
    dest = os.path.join(FONTS_DIR, tgz[:-4]); os.makedirs(dest, exist_ok=True)
    with tarfile.open(os.path.join(FONTS_DIR, tgz)) as t: t.extractall(dest)
    return os.path.join(dest, "package")

def face(nome, familia, peso=400, estilo="normal", subsets=("latin",)):
    out = []
    for sub in subsets:
        p = os.path.join(_pkgdir(nome), "files", f"{nome}-{sub}-{peso}-{estilo}.woff2")
        if not os.path.exists(p): continue
        b64 = base64.b64encode(open(p, "rb").read()).decode()
        rng = "" if sub == "latin" else ";unicode-range:U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"
        out.append(f"@font-face{{font-family:'{familia}';font-style:{estilo};font-weight:{peso};font-display:swap;src:url(data:font/woff2;base64,{b64}) format('woff2'){rng}}}")
    if not out: raise FileNotFoundError(f"{nome} {peso} {estilo}")
    return "\n".join(out)
