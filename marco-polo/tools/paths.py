# Caminhos usados por todos os scripts de geração.
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def p(*a): return os.path.join(ROOT, *a)
SRC_APP = p('src', 'app.html')              # fonte do app (é a versão publicada no Claude)
ADDON_CLIENT = p('src', 'addon-client.js')  # camada do complemento: planilha como portfólio
BRAND = p('brand')                          # logos, ícones e favicons (versionados)
SITE = p('dist', 'site')                    # site gerado (fora do versionamento)
LISTING = p('addon', 'listagem')            # material da listagem no Marketplace (versionado)
def font(family, weight, ext='woff'):
    """family: 'instrument-sans' ou 'ibm-plex-mono' (pacotes @fontsource instalados pelo npm)."""
    f = p('node_modules', '@fontsource', family, 'files', f'{family}-latin-{weight}-normal.{ext}')
    if not os.path.exists(f):
        raise SystemExit(f'Fonte não encontrada: {f}\nRode "npm install" na raiz do repositório.')
    return f
