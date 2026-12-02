import re,json,html,sys
src=open(sys.argv[1],encoding='utf-8').read()
tpl=open('template.html',encoding='utf-8').read()
head=src[:src.find('<style>')]
head=head.replace('<meta name="theme-color" content="#F3F1EC">','<meta name="theme-color" content="#0E1F55">')
fonts='\n'.join(m.group(0) for m in re.finditer(r"@font-face\{font-family:'(Spectral|Space Grotesk)'[^}]*\}",src))
assert fonts.count('@font-face')==6
mark=re.search(r'<a class="mark"[^>]*>(<svg.*?</svg>)',src,re.S).group(1)
i=src.find('const DATA = ')+len('const DATA = ')
d,end=json.JSONDecoder().raw_decode(src[i:])
rooms={r['id']:r for r in d['rooms']}
VERB={'ler':'ler','rezar':'rezar','praticar':'praticar','contemplar':'contemplar','conhecer':'me conhecer','jogar':'jogar','criar':'criar','decidir':'decidir'}
e=lambda s: html.escape(s,quote=True)
def glyph(n):
    m=re.search(r'[^\W\d_]',n); return m.group(0) if m else '·'
tiles=''.join(
 f'<a class="obra" href="{e(w["url"])}" data-id="{e(w["id"])}" data-sala="{e(w["rooms"][0])}" target="_blank" rel="noopener">'
 f'<span class="obra-sala">{e(rooms[w["rooms"][0]]["name"]["pt"])}</span>'
 f'<span class="obra-glifo" aria-hidden="true">{e(glyph(w["name"]["pt"]))}</span>'
 f'<span class="obra-nome">{e(w["name"]["pt"])}</span>'
 f'<span class="obra-faz">{e(", ".join(VERB[v] for v in w.get("fazer",[])))}</span></a>' for w in d['works'])
out=(tpl.replace('{{HEAD}}',head.rstrip()).replace('{{FONTS}}',fonts).replace('{{MARK}}',mark)
     .replace('{{DATA}}',json.dumps(d,ensure_ascii=False,separators=(',',':')))
     .replace('{{STATIC}}',tiles).replace('{{COUNT_TEXT}}',f'Todas as {len(d["works"])} obras'))
assert '{{' not in out
open(sys.argv[2],'w',encoding='utf-8').write(out)
print(len(out))
