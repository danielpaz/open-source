"""Ronin: gera as versões EN e ES do jogo inteiro (narrativa, tabelas e interface) a partir de i18n/{pt,en,es}.txt.
Cada idioma vira um <script type="text/plain" id="ronin-src-xx">; um carregador escolhe o idioma (?lang, localStorage,
navegador) e executa só aquele. Cada idioma tem o seu próprio jogo salvo. Rodar depois de adaptar.py e antes de tema/galeria:
python3 tools/build/ronin/idiomas.py apps/ronin.html"""
import sys,os,re
p=sys.argv[1]; s=open(p).read(); here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'i18n')
def carrega(l):
    d={}
    for ln in open(os.path.join(here,l+'.txt'),encoding='utf-8').read().split('\n'):
        if '|' in ln: k,v=ln.split('|',1); d[int(k)]=v
    return d
EXTRA={
 'en':[("' e '","' and '"),("'É '","'It is '"),("' Técnica: '","' Technique: '"),("' contra '","' vs '"),("' usa '","' uses '"),("' mantém '","' holds '"),("' de '","' of '"),("plural(qtdSoldados,'soldado','soldados')","plural(qtdSoldados,'soldier','soldiers')"),("'meditação'","'meditation'"),("' Clã: '","' Clan: '"),
       ("(S.morto?'morto':","(S.morto?'dead':"),("'inteiro'))","'unhurt'))"),
       ('placeholder="Ele foi expulso do clã depois de matar o próprio pai. Só percebeu o que tinha feito quando o sol se punha…"','placeholder="He was cast out of the clan after killing his own father. He only understood what he had done as the sun went down…"'),
       ('placeholder="Escreva como um roteiro — ou na primeira pessoa, como o diário do ronin."','placeholder="Write it like a script — or in the first person, as the ronin’s diary."')],
 'es':[("' e '","' y '"),("'É '","'Es '"),("' usa '","' usa a '"),("' mantém '","' retiene a '"),("plural(qtdSoldados,'soldado','soldados')","plural(qtdSoldados,'soldado','soldados')"),("'meditação'","'meditación'"),("' Clã: '","' Clan: '"),
       ("(S.morto?'morto':","(S.morto?'muerto':"),("'inteiro'))","'ileso'))"),
       ('placeholder="Ele foi expulso do clã depois de matar o próprio pai. Só percebeu o que tinha feito quando o sol se punha…"','placeholder="Lo expulsaron del clan después de matar a su propio padre. Solo comprendió lo que había hecho cuando el sol se ponía…"'),
       ('placeholder="Escreva como um roteiro — ou na primeira pessoa, como o diário do ronin."','placeholder="Escríbelo como un guion — o en primera persona, como el diario del ronin."')]}
PT=carrega('pt')
# desfaz uma geração anterior
s=re.sub(r'\n?<!-- ronin-i18n:inicio -->[\s\S]*?<!-- ronin-i18n:fim -->\n?','\n',s)
s=s.replace('<script type="text/plain" id="ronin-src-pt">','<script>',1)
a=s.find('<script>',s.find('<body')); b=s.find('</script>',a)
code=s[a+8:b]
def traduz(l):
    T=carrega(l)
    for k in T:
        pv=PT[k]
        if pv.endswith(' ') and not T[k].endswith(' '): T[k]+=' '
        if pv.startswith(' ') and not T[k].startswith(' '): T[k]=' '+T[k]
    for k,v in T.items(): assert "'" not in v and '\\' not in v.replace('\\u2019',''), (l,k)
    i=code.find('/* i18n:inicio'); j=code.find('/* i18n:fim')
    def sub(seg):
        def f(m):
            v=m.group(1); k=IDX.get(v)
            return "'"+T[k]+"'" if k is not None and k in T else m.group(0)
        return re.sub(r"'((?:[^'\\\n]|\\.)*)'",f,seg)
    out=sub(code[:i])+code[i:j]+sub(code[j:])
    for a_,b_ in EXTRA[l]:
        assert a_ in out,(l,a_); out=out.replace(a_,b_)
    out=out.replace("var CHAVE='ronin.save.v1';","var CHAVE='ronin.save.v1."+l+"';")
    return out
IDX={v:k for k,v in PT.items()}
ld='''<!-- ronin-i18n:inicio --><script>(function(){var L=['pt','en','es'],q=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1],l;
try{l=q||localStorage.getItem('ronin.lang');}catch(e){} l=l||(navigator.language||'pt').slice(0,2); if(L.indexOf(l)<0) l='pt';
var src=document.getElementById('ronin-src-'+l), sc=document.createElement('script'); sc.textContent=src.textContent; src.parentNode.insertBefore(sc,src.nextSibling);})();</script><!-- ronin-i18n:fim -->'''
blocos='<!-- ronin-i18n:inicio -->'+''.join('<script type="text/plain" id="ronin-src-%s">%s</script>'%(l,traduz(l)) for l in ('en','es'))+'<!-- ronin-i18n:fim -->\n'
s=s[:a]+'<script type="text/plain" id="ronin-src-pt">'+code+'</script>\n'+blocos+ld+s[b+9:]
open(p,'w').write(s)
