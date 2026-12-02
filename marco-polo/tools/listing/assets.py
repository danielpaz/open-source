import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Ícones da listagem, logo da tela de consentimento OAuth e banner do cartão (220×140)
import os, sys, json, glob, subprocess
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
OUT = LISTING
os.makedirs(f'{OUT}/icons', exist_ok=True)
meta = json.load(open(os.path.join(BRAND, 'meta.json')))
W700 = font('instrument-sans', 700)
def text_path(text, size, x0, base, tracking=-0.4):
    f = TTFont(W700); gs = f.getGlyphSet(); cm = f.getBestCmap(); sc = size / f['head'].unitsPerEm; x = x0; d = []
    for ch in text:
        g = cm[ord(ch)]; pen = SVGPathPen(gs); gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x, base))); d.append(pen.getCommands()); x += gs[g].width * sc + tracking
    return ' '.join(d), x - tracking
W500 = font('instrument-sans', 500)
def text_path_w(fontfile, text, size, x0, base, tracking=0):
    f = TTFont(fontfile); gs = f.getGlyphSet(); cm = f.getBestCmap(); sc = size / f['head'].unitsPerEm; x = x0; d = []
    for ch in text:
        g = cm[ord(ch)]; pen = SVGPathPen(gs); gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x, base))); d.append(pen.getCommands()); x += gs[g].width * sc + tracking
    return ' '.join(d), x - tracking
# cartão: fundo azul-petróleo, marca + nome no topo e um mini Gantt com dependências e um marco
name_d, _ = text_path('Marco Polo', 21, 56, 37, -0.3)
tag_d, _ = text_path_w(W500, 'Gantt · Roadmaps', 10, 57, 51, 0.15)
grid = ''.join(f'<line x1="{x}" y1="66" x2="{x}" y2="140" stroke="#fff" stroke-opacity=".07"/>' for x in range(16, 220, 24))
bars = ('<rect x="16" y="74" width="62" height="11" rx="5.5" fill="#fff"/>'
        '<rect x="70" y="94" width="78" height="11" rx="5.5" fill="#7fd3d9"/>'
        '<rect x="70" y="94" width="40" height="11" rx="5.5" fill="#fff" fill-opacity=".55"/>'
        '<rect x="140" y="114" width="46" height="11" rx="5.5" fill="#fff" fill-opacity=".85"/>'
        '<path d="M80 79.5h5v14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>'
        '<path d="M150 99.5h5v14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>'
        '<path d="M200 111.5l7.5 7.5-7.5 7.5-7.5-7.5z" fill="#f2a93b"/>'
        '<line x1="124" y1="66" x2="124" y2="140" stroke="#f2a93b" stroke-width="1.4" stroke-dasharray="3 3" stroke-opacity=".9"/>')
banner = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 140" width="220" height="140">'
          f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#063f46"/><stop offset=".6" stop-color="#0a5c66"/><stop offset="1" stop-color="#0d7480"/></linearGradient></defs>'
          f'<rect width="220" height="140" fill="url(#g)"/>{grid}'
          f'<g transform="translate(16 16) scale(.5625)">{meta["mark_inner"]}<rect width="64" height="64" rx="14" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></g>'
          f'<path d="{name_d}" fill="#fff"/><path d="{tag_d}" fill="#bfe7ea"/>{bars}</svg>')
open(f'{OUT}/card-banner.svg', 'w').write(banner)
js = """const {Resvg}=require('@resvg/resvg-js');const fs=require('fs');const [src,out,w]=process.argv.slice(1);
fs.writeFileSync(out,new Resvg(fs.readFileSync(src,'utf8'),{fitTo:{mode:'width',value:+w}}).render().asPng())"""
def png(src, out, w): subprocess.run(['node', '-e', js, src, out, str(w)], check=True, cwd=ROOT)
png(f'{OUT}/card-banner.svg', f'{OUT}/card-banner-220x140.png', 220)
mark = os.path.join(BRAND, 'marcopolo-mark.svg')
for s in (32, 48, 96, 128): png(mark, f'{OUT}/icons/icon-{s}.png', s)
png(mark, f'{OUT}/icons/oauth-logo-120.png', 120)
# a tela de consentimento pede imagem quadrada; fundo opaco evita borda preta em alguns visualizadores
for f in ('oauth-logo-120.png',):
    a = Image.open(f'{OUT}/icons/{f}').convert('RGBA'); bg = Image.new('RGB', a.size, (255, 255, 255)); bg.paste(a, mask=a); bg.save(f'{OUT}/icons/{f}')
for f in sorted(os.listdir(f'{OUT}/icons')) + ['card-banner-220x140.png']:
    p = f'{OUT}/icons/{f}' if f.startswith(('icon', 'oauth')) else f'{OUT}/{f}'
    print(f, Image.open(p).size)
