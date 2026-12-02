"""Imsak: acrescenta PT e ES (interface, FAQ, hadices e notas de ciência) a partir de pt.json/es.json.
Idempotente: python3 tools/build/imsak/idiomas.py apps/imsak.html"""
import sys,os,json,re
p=sys.argv[1]; s=open(p).read(); D=json.JSONDecoder(); here=os.path.dirname(os.path.abspath(__file__))
L={l:json.load(open(os.path.join(here,l+'.json'))) for l in ('pt','es')}
def troca(nome,fn):
    global s
    i=s.find('const '+nome+' = ');
    if i<0: i=s.find(nome+' = ')
    j=s.find('=',i)+1
    while s[j]==' ': j+=1
    obj,end=D.raw_decode(s[j:]); fn(obj)
    s=s[:j]+json.dumps(obj,ensure_ascii=False,separators=(', ',': '))+s[j+end:]
def i18n(o):
    for l in L: o[l]=L[l]['I18N']
def faq(o):
    for l in L: o[l]=L[l]['FAQ']
def had(o):
    assert len(o)==len(L['pt']['H'])
    for k,h in enumerate(o):
        for l in L: h[l]=L[l]['H'][k]
def sci(o):
    for l in L: o[l]=L[l]['SC']
troca('I18N',i18n); troca('FAQ',faq); troca('HADITHS',had); troca('SCI_TR',sci)
s=re.sub(r'const LANGS = \{[^}]*\};','const LANGS = {pt:"PT",en:"EN",es:"ES",ar:"AR",id:"ID"};',s,count=1)
s=s.replace('"inLanguage":["en","id","ar"]','"inLanguage":["en","id","ar","pt","es"]')
m=re.search(r'<link rel="alternate" hreflang="id"[^>]*>',s)
if m and 'hreflang="pt"' not in s:
    a=m.group(0); s=s.replace(a,a+a.replace('"id"','"pt"').replace('lang=id','lang=pt')+a.replace('"id"','"es"').replace('lang=id','lang=es'),1)
open(p,'w').write(s)
