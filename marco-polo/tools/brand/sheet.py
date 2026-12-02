import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
from PIL import Image, ImageDraw, ImageFont
import glob
O=BRAND+'/'
F=lambda w,s: ImageFont.truetype(font('instrument-sans',w),s,layout_engine=ImageFont.Layout.BASIC)
W,H=1600,1000;im=Image.new('RGB',(W,H),'#eef2f4');d=ImageDraw.Draw(im)
def card(x,y,w,h,fill):d.rounded_rectangle([x,y,x+w,y+h],radius=22,fill=fill)
def put(f,x,y,w=None):
    p=Image.open(O+f).convert('RGBA')
    if w:p=p.resize((w,round(p.height*w/p.width)),Image.LANCZOS)
    im.paste(p,(x,y),p);return p.size
def lab(t,x,y,c='#566673'):d.text((x,y),t,font=F(600,17),fill=c)
# logo claro e escuro
card(40,40,1010,250,'#ffffff');lab('LOGO · FUNDO CLARO',72,64);put('marcopolo-logo.png',72,120,560)
card(40,310,1010,250,'#0d1317');lab('LOGO · FUNDO ESCURO',72,334,'#9dabb5');put('marcopolo-logo-dark.png',72,390,560)
# símbolo grande e logo vertical
card(1070,40,490,520,'#ffffff');lab('SÍMBOLO',1102,64);put('icon-512.png',1175,120,280)
lab('Rota em três tarefas até o marco',1102,430,'#15212b');lab('#0d7480 · #f2a93b · #ffffff',1102,462,'#8796a2')
# favicons em tamanho real e ampliados
card(40,580,760,380,'#ffffff');lab('FAVICON · TAMANHO REAL E AMPLIADO',72,604)
x=72
for f,s in (('favicon-16.png',16),('favicon-32.png',32),('favicon-48.png',48)):
    p=Image.open(O+f).convert('RGBA');im.paste(p,(x,672),p)
    big=p.resize((s*6 if s==16 else s*3,)*2,Image.NEAREST);im.paste(big,(x,730),big);lab(f'{s}px',x,690+s if s<48 else 740+48*3+0,'#8796a2') if False else None
    d.text((x,880),f'{s} px',font=F(500,16),fill='#8796a2');x+=max(big.width,60)+56
# aba do navegador
card(820,580,740,380,'#ffffff');lab('NO NAVEGADOR E NO CELULAR',852,604)
d.rounded_rectangle([852,650,1528,720],radius=12,fill='#dfe5ea');d.rounded_rectangle([868,660,1180,712],radius=10,fill='#ffffff')
p=Image.open(O+'favicon-32.png').convert('RGBA').resize((22,22),Image.LANCZOS);im.paste(p,(884,675),p)
d.text((916,672),'Marco Polo · Gantt',font=F(500,18),fill='#15212b')
for i,(f,n) in enumerate((('apple-touch-icon.png','iPhone'),('icon-maskable-192.png','Android'))):
    p=Image.open(O+f).convert('RGBA').resize((120,120),Image.LANCZOS)
    if n=='Android':
        m=Image.new('L',(120,120),0);ImageDraw.Draw(m).ellipse([0,0,119,119],fill=255);p.putalpha(m)
    else:
        m=Image.new('L',(120,120),0);ImageDraw.Draw(m).rounded_rectangle([0,0,119,119],radius=27,fill=255);p.putalpha(m)
    xx=900+i*200;im.paste(p,(xx,760),p);d.text((xx+60,900),n,font=F(500,16),fill='#8796a2',anchor='mm')
d.rounded_rectangle([1300,760,1420,880],radius=27,fill='#0d1317');p=Image.open(O+'favicon.svg'.replace('.svg','-48.png')).convert('RGBA').resize((80,80),Image.LANCZOS);im.paste(p,(1320,780),p);d.text((1360,900),'Tema escuro',font=F(500,16),fill='#8796a2',anchor='mm')
im.save(O+'brand-sheet.png',optimize=True);print('ok')
