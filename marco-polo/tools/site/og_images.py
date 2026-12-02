# Imagens de compartilhamento (Open Graph) do site, em EN/PT/ES
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..' if os.path.basename(os.path.dirname(os.path.abspath(__file__))) != 'tools' else '.'))
from paths import ROOT, p, font as pfont, SRC_APP, ADDON_CLIENT, BRAND, SITE, LISTING
os.makedirs(SITE, exist_ok=True)
from PIL import Image, ImageDraw, ImageFont
import glob
F=lambda w: pfont('instrument-sans',w)
M=pfont('ibm-plex-mono',500)
S=3  # supersampling
C=dict(bg='#eef2f4',surface='#ffffff',line='#dbe2e6',line2='#edf1f3',fg='#15212b',muted='#566673',faint='#8796a2',acc='#0d7480',soft='#cfe9eb',crit='#d5432f',csoft='#f9d8d2',sum='#2a3a47',today='#df9a2b',violet='#7a4fc9',blue='#2f6fd0',orange='#d6722a',we='#f3f6f7')
def mix(a,b,k):
    a=[int(a[i:i+2],16) for i in (1,3,5)];b=[int(b[i:i+2],16) for i in (1,3,5)]
    return tuple(round(x*k+y*(1-k)) for x,y in zip(a,b))
def font(w,size): return ImageFont.truetype(F(w),size*S)
TXT={'en':('Free Gantt charts and project portfolios','Dependencies · Critical path · PNG and CSV export'),
     'pt':('Gráfico de Gantt e portfólios de projetos grátis','Dependências · Caminho crítico · Exporta PNG e CSV'),
     'es':('Diagramas de Gantt y portafolios de proyectos gratis','Dependencias · Ruta crítica · Exporta PNG y CSV')}
def logo(d,x,y,size,color,width):
    u=size/24
    for (a,b,yy) in [(4,13,6),(8,19,12),(6,13,18)]:
        d.line([(x+a*u,y+yy*u),(x+b*u,y+yy*u)],fill=color,width=round(width))
        for cx in (x+a*u,x+b*u): d.ellipse([cx-width/2,y+yy*u-width/2,cx+width/2,y+yy*u+width/2],fill=color)
def og(lang):
    W,H=1200*S,630*S;im=Image.new('RGB',(W,H),C['bg']);d=ImageDraw.Draw(im)
    s=lambda v:v*S
    # marca e textos
    mk=Image.open(os.path.join(BRAND,'icon-512.png')).convert('RGBA').resize((s(66),s(66)),Image.LANCZOS);im.paste(mk,(s(60),s(50)),mk)
    d.text((s(140),s(50)),'Marco Polo',font=font(700,64),fill=C['fg'])
    d.text((s(1140),s(78)),'marcopolo.website',font=ImageFont.truetype(M,s(22)),fill=C['acc'],anchor='rm')
    t1,t2=TXT[lang]
    d.text((s(60),s(150)),t1,font=font(600,44),fill=C['fg'])
    d.text((s(60),s(214)),t2,font=font(500,28),fill=C['muted'])
    # cartão com um Gantt estilizado
    x0,y0,x1,y1=s(60),s(286),s(1140),s(590)
    d.rounded_rectangle([x0,y0,x1,y1],radius=s(18),fill=C['surface'],outline=C['line'],width=s(2))
    gx=s(330);hy=y0+s(44);row=s(40)
    d.line([(gx,y0),(gx,y1)],fill=C['line'],width=s(2))
    d.line([(x0,hy),(x1,hy)],fill=C['line'],width=s(2))
    dw=s(28);t0=gx
    for i in range(0,28):
        x=t0+i*dw
        if i%7 in (5,6): d.rectangle([x,hy,x+dw,y1-s(2)],fill=C['we'])
        d.line([(x,hy),(x,y1-s(2))],fill=C['line2'],width=s(2))
        if i%7==0 and x+s(60)<x1: d.rounded_rectangle([x+s(8),y0+s(16),x+s(52),y0+s(28)],radius=s(5),fill=C['line'])
    d.rounded_rectangle([x0+s(24),y0+s(16),x0+s(120),y0+s(28)],radius=s(5),fill=C['line'])
    rows=[('sum',0,21,C['sum'],0,0,180),('bar',0,5,C['acc'],1.0,1,150),('bar',3,6,C['acc'],.5,1,190),('bar',6,7,C['violet'],0,2,130),('bar',9,8,C['crit'],0,1,170),('bar',17,4,C['orange'],0,2,120)]
    pos=[]
    for r,(kind,st,du,col,pg,lvl,lw) in enumerate(rows):
        cy=hy+row*r+row//2+s(4)
        lx=x0+s(26)+lvl*s(18)
        d.rounded_rectangle([lx,cy-s(6),lx+s(lw),cy+s(6)],radius=s(6),fill=C['sum'] if kind=='sum' else C['line'])
        bx,bw=t0+st*dw+s(2),du*dw-s(4)
        if kind=='sum':
            d.rectangle([bx,cy-s(8),bx+bw,cy+s(2)],fill=col)
            d.polygon([(bx,cy+s(2)),(bx+s(10),cy+s(2)),(bx,cy+s(10))],fill=col)
            d.polygon([(bx+bw,cy+s(2)),(bx+bw-s(10),cy+s(2)),(bx+bw,cy+s(10))],fill=col)
        else:
            d.rounded_rectangle([bx,cy-s(12),bx+bw,cy+s(12)],radius=s(7),fill=mix(col,C['surface'],.24),outline=col,width=s(2))
            if pg: d.rounded_rectangle([bx,cy-s(12),bx+bw*pg,cy+s(12)],radius=s(7),fill=col)
        pos.append((bx,bx+bw,cy))
    def arrow(a,b,col):
        (_,ax,ay),(bx,_,by)=(pos[a][0],pos[a][1],pos[a][2]),pos[b]
        mx=ax+s(10)
        d.line([(ax,ay),(mx,ay),(mx,by),(bx-s(4),by)],fill=col,width=s(3),joint='curve')
        d.polygon([(bx,by),(bx-s(11),by-s(6)),(bx-s(11),by+s(6))],fill=col)
    arrow(1,3,C['faint']);arrow(2,4,C['crit']);arrow(4,5,C['crit'])
    tx=t0+11*dw+dw//2
    d.line([(tx,hy),(tx,y1-s(2))],fill=C['today'],width=s(4))
    return im.resize((1200,630),Image.LANCZOS)
for lang in ('en','pt','es'):
    og(lang).save(f'{SITE}/og-image{"" if lang=="en" else "-"+lang}.png',optimize=True)
def icon(size,rounded):
    W=size*S;im=Image.new('RGBA',(W,W),(0,0,0,0));d=ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle([0,0,W-1,W-1],radius=W*0.22,fill=C['acc'])
    else: d.rectangle([0,0,W,W],fill=C['acc'])
    pad=W*0.2;logo(d,pad,pad,W-2*pad,'#ffffff',W*0.11)
    return im.resize((size,size),Image.LANCZOS)
print('ok')
