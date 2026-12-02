import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Gera a identidade do Marco Polo: símbolo, logo horizontal (claro/escuro), favicons e ícones de app.
# O texto do logo é convertido em contornos, então os SVGs não dependem de nenhuma fonte instalada.
import os, glob, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

OUT = BRAND
os.makedirs(OUT, exist_ok=True)
TEAL, TEAL_D, AMBER, WHITE = '#0d7480', '#0a5f69', '#f2a93b', '#ffffff'
INK, INK_DARK = '#15212b', '#e3eaee'

# ---------- símbolo (grade 64) ----------
# três tarefas em escada formam a rota; o losango âmbar é o marco de chegada
def mark_shapes(bg=True, full_bleed=False, simple=False):
    s = []
    if bg:
        s.append(f'<rect width="64" height="64" rx="{0 if full_bleed else 14}" fill="{TEAL}"/>')
    if simple:   # versão para 16 px: duas barras grossas e o marco
        s += [f'<rect x="9" y="15" width="30" height="12" rx="6" fill="{WHITE}"/>',
              f'<rect x="17" y="35" width="18" height="12" rx="6" fill="{WHITE}"/>',
              f'<path d="M48 30 L57 41 L48 52 L39 41 Z" fill="{AMBER}"/>']
    else:
        s += [f'<rect x="10" y="14" width="26" height="9" rx="4.5" fill="{WHITE}"/>',
              f'<rect x="18" y="27.5" width="26" height="9" rx="4.5" fill="{WHITE}"/>',
              f'<rect x="26" y="41" width="13" height="9" rx="4.5" fill="{WHITE}"/>',
              f'<path d="M49.5 37 L58 45.5 L49.5 54 L41 45.5 Z" fill="{AMBER}"/>']
    return ''.join(s)

def mark_svg(size=64, **kw):
    inner = mark_shapes(**kw)
    if kw.get('full_bleed'):   # ícone "maskable": desenho dentro da zona segura de 80%
        inner = f'<rect width="64" height="64" fill="{TEAL}"/><g transform="translate(6.4 6.4) scale(.8)">{mark_shapes(bg=False)}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="{size}" height="{size}">{inner}</svg>'

# ---------- texto em contornos ----------
def text_path(text, woff, size, x0, baseline, tracking=0):
    f = TTFont(woff); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    sc = size / upm; x = x0; d = []
    for ch in text:
        gname = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[gname].draw(TransformPen(pen, (sc, 0, 0, -sc, x, baseline)))
        d.append(pen.getCommands())
        x += gs[gname].width * sc + tracking
    return ' '.join(d), x - tracking

WOFF700 = font('instrument-sans', 700)

def logo_svg(color, h=64):
    d, end = text_path('Marco Polo', WOFF700, 40, 80, 46.5, tracking=-0.6)
    w = round(end + 4)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 64" width="{round(w*h/64)}" height="{h}">'
            f'<title>Marco Polo</title>{mark_shapes()}<path d="{d}" fill="{color}"/></svg>'), w

def logo_stacked_svg(color):
    d, end = text_path('Marco Polo', WOFF700, 40, 0, 0, tracking=-0.6)
    tw = end; W = max(tw, 160) + 40
    tx = (W - tw) / 2
    d2, _ = text_path('Marco Polo', WOFF700, 40, tx, 190, tracking=-0.6)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {round(W)} 216" width="{round(W)}" height="216"><title>Marco Polo</title>'
            f'<g transform="translate({(W-128)/2} 12) scale(2)">{mark_shapes()}</g><path d="{d2}" fill="{color}"/></svg>')

files = {
    'marcopolo-mark.svg': mark_svg(256),
    'favicon.svg': mark_svg(64),
    'favicon-simple.svg': mark_svg(16, simple=True),
    'icon-maskable.svg': mark_svg(512, full_bleed=True),
}
lt, wl = logo_svg(INK); dk, _ = logo_svg(INK_DARK)
files['marcopolo-logo.svg'] = lt
files['marcopolo-logo-dark.svg'] = dk
files['marcopolo-logo-stacked.svg'] = logo_stacked_svg(INK)
for k, v in files.items():
    open(f'{OUT}/{k}', 'w').write(v + '\n')
json.dump({'logo_w': wl, 'mark_inner': mark_shapes(), 'mark_simple': mark_shapes(simple=True)}, open(f'{OUT}/meta.json', 'w'))
print('ok', list(files))
