"""AstroCat (antes Astrologia Felina) no galer.ia.br: a partir de fonte.html (o app original) gera apps/astrocat.html com
- endereço da obra em https://www.galer.ia.br/astrocat (canonical, og:url, hreflang, URLS do JS e JSON-LD);
- sem Google Fonts (as fontes vão embutidas por tools/tema.py, tema astrocat.css);
- cabeçalho fixo mínimo (header.trilho-hdr) para o trilho; o herói e o rodapé passam para dentro do <main>;
- ícones SVG no menu e no botão de tema (lua/sol).
Depois rodar: tema.py → trilho.py → galeria.py.
Uso: python3 tools/build/astrocat/adaptar.py apps/astrocat.html"""
import sys, os, re, json
here = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(here, 'fonte.html'), encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:90]
    s = s.replace(a, b, n)

URL = 'https://www.galer.ia.br/astrocat'

# ---------- nome da obra: AstroCat (o livro continua sendo Cat Astrology; "astrologia felina" minúsculo é o assunto) ----------
s = s.replace('Astrologia Felina', 'AstroCat').replace('Astrología Felina', 'AstroCat')
rep("title:'Cat Astrology — ", "title:'AstroCat — ")
rep("h1:'Cat Astrology'", "h1:'AstroCat'")

# ---------- endereço ----------
s = s.replace('https://catastrology.net/', URL + '?lang=en')
s = s.replace('https://astrologiafelina.com.br/', URL)
assert 'astrologiafelina.com.br' not in s and 'catastrology.net' not in s
rep('<meta property="og:site_name" content="AstroCat">', '<meta property="og:site_name" content="galer.ia.br">')
s = re.sub(r'<!-- Imagem de pré-visualização:.*?-->\n', '', s, flags=re.S)

# JSON-LD: o site é o galer.ia.br; o app é parte dele
m = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', s, re.S)
ld = json.loads(m.group(2))
for g in ld['@graph']:
    if g['@type'] == 'WebSite':
        g.update({'@id': 'https://www.galer.ia.br/#site', 'url': 'https://www.galer.ia.br/', 'name': 'galer.ia.br',
                  'description': 'Clássicos da sabedoria como apps interativos, em um único arquivo, três idiomas, sem cadastro e sem rastreamento.'})
    if g['@type'] == 'WebApplication':
        g['isPartOf'] = {'@id': 'https://www.galer.ia.br/#site'}
        g['alternateName'] = ['Astrologia Felina', 'Astrología Felina', 'Cat Astrology']
        g['author'] = {'@type': 'Organization', 'name': 'galer.ia.br', 'url': 'https://www.galer.ia.br/'}
s = s[:m.start(2)] + '\n' + json.dumps(ld, ensure_ascii=False, indent=2) + '\n' + s[m.end(2):]

# ---------- sem dependências externas ----------
s = re.sub(r'<link rel="preconnect" href="https://fonts\.[^"]+"[^>]*>\n', '', s)
s = re.sub(r'<link href="https://fonts\.googleapis\.com[^"]*" rel="stylesheet">\n', '', s)
assert 'googleapis' not in s and 'gstatic' not in s

# ---------- estrutura: header fixo mínimo; herói e rodapé dentro do main ----------
heroi = re.search(r'  <header class="topo">.*?</header>\n', s, re.S).group(0)
s = s.replace(heroi, '')
rodape = re.search(r'  <footer>.*?</footer>\n', s, re.S).group(0)
s = s.replace(rodape, '')
rep('  <nav class="abas"', '  <header class="trilho-hdr topo-app"><b id="tt-marca">AstroCat</b></header>\n\n  <nav class="abas"')
rep('  <main id="conteudo">\n', '  <main id="conteudo">\n' + heroi.replace('<header class="topo">', '<div class="topo">').replace('</header>', '</div>'))
rep('  </main>\n', rodape + '  </main>\n')
rep('header.topo{', '.topo{')
rep("  header.topo{padding:18px 0 18px}", "  .topo{padding:18px 0 18px}")
rep("txt('tt-h1', t.h1);", "txt('tt-h1', t.h1); txt('tt-marca', t.h1);")

# ---------- ícones SVG ----------
SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
IC = {
    '☾': SV + '<path d="M12 3a6 6 0 0 0 9 7.8A9 9 0 1 1 12 3z"/><path d="M17 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></svg>',
    '✧': SV + '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 4"/><path d="M12 17.4h.01"/></svg>',
    '✦': SV + '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.9 2.9M15.5 15.5l2.9 2.9M5.6 18.4l2.9-2.9M15.5 8.5l2.9-2.9"/></svg>',
    '◈': SV + '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>',
}
for g, svg in IC.items():
    rep(f'<span class="ic" aria-hidden="true">{g}</span><span class="rot">', f'<span class="ic trilho-keep" aria-hidden="true">{svg}</span><span class="rot">')
SOL = SV + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
LUA = SV + '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
rep('<span class="ic" id="ic-tema" aria-hidden="true">☀︎</span>', f'<span class="ic" id="ic-tema" aria-hidden="true">{SOL}</span>')
rep("$('#ic-tema').textContent = escuroAtivo ? '☀︎' : '☾';",
    "$('#ic-tema').innerHTML = escuroAtivo ? " + json.dumps(SOL) + " : " + json.dumps(LUA) + ";")

# ---------- rótulos longos do trilho: hífen opcional (o trilho tem 80 px) ----------
rep('<span class="rot">Compatibilidade</span>', '<span class="rot">Compati&shy;bilidade</span>')
rep("compat:'Compatibilidade', aria", "compat:'Compati\\u00adbilidade', aria")
rep("compat:'Compatibilidad', aria", "compat:'Compati\\u00adbilidad', aria")
rep("compat:'Compatibility', aria", "compat:'Compati\\u00adbility', aria")

open(sys.argv[1], 'w', encoding='utf-8').write(s)
print(sys.argv[1], len(s.encode()))
