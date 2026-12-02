import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
# Favicon de 16 px desenhado pixel a pixel: barras e marco sem serrilhado
from PIL import Image, ImageDraw
O=BRAND+'/'
S=8;bg=Image.new('RGBA',(16*S,16*S),(0,0,0,0));ImageDraw.Draw(bg).rounded_rectangle([0,0,16*S-1,16*S-1],radius=3.5*S,fill=(13,116,128,255))
im=bg.resize((16,16),Image.LANCZOS);px=im.load()
W=(255,255,255,255);A=(242,169,59,255);Wh=(255,255,255,150)
def bar(r0,c0,c1):
    for r in (r0,r0+1):
        for c in range(c0,c1+1):px[c,r]=W
    for r in (r0,r0+1):  # pontas arredondadas sugeridas por meio-tom
        pass
bar(3,2,8);bar(7,4,10);bar(11,6,8)
for r,cs in {9:[12],10:[11,12,13],11:[10,11,12,13,14],12:[11,12,13],13:[12]}.items():
    for c in cs:px[c,r]=A
im.save(O+'favicon-16.png')
ims=[Image.open(O+f).convert('RGBA') for f in ('favicon-16.png','favicon-32.png','favicon-48.png')]
ims[2].save(O+'favicon.ico',format='ICO',sizes=[(16,16),(32,32),(48,48)],append_images=ims[:2])
print('ok')
# ícone do iPhone sem transparência (o iOS preencheria o fundo de preto)
a=Image.open(O+'apple-touch-icon.png').convert('RGBA');bg=Image.new('RGB',a.size,(13,116,128));bg.paste(a,mask=a);bg.save(O+'apple-touch-icon.png')
