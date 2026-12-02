"""Eneagrama: acrescenta o espanhol (tipos, asas, direções e as 36 afirmações do teste) ao DATA a partir de es.json.
Idempotente: python3 tools/build/eneagram/espanhol.py apps/eneagram.html"""
import sys,os,json
p=sys.argv[1]; s=open(p).read()
ES=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'es.json')))
i=s.find('const DATA = ')+13; D,end=json.JSONDecoder().raw_decode(s[i:])
for t,o in D.items():
    for k,v in o.items():
        if k=='questions':
            for q,e in zip(v,ES[f'{t}.questions'],strict=True): q['es']=e
        elif k=='wings':
            for w in ('wA','wB'): v[w]['es']=ES[f'{t}.wings.{w}']
        else:
            e=ES[f'{t}.{k}']; assert type(e)==type(v['pt']) and (not isinstance(e,list) or len(e)==len(v['pt'])),(t,k); v['es']=e
s=s[:i]+json.dumps(D,ensure_ascii=False)+s[i+end:]
open(p,'w').write(s)
