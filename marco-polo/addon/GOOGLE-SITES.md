# Páginas exigidas pelo Google no Google Sites

O site www.marcopolo.website está no Google Sites, que não aceita upload de HTML. As quatro páginas são criadas no editor, colando o texto do kit.

Abra `google-sites/kit-google-sites.html` no navegador. Cada bloco tem um botão **Copiar conteúdo** (títulos, negrito, listas e links são mantidos ao colar).

## 1. Criar cada página

1. Em https://sites.google.com, abra o site.
2. Painel da direita > **Páginas** > **+** (no rodapé do painel).
3. Preencha o **Nome**, abra **Avançado** e preencha o **Caminho personalizado**. Clique em **Concluído**.
4. No kit, clique em **Copiar conteúdo** do bloco correspondente.
5. Na página: **Inserir > Caixa de texto**, clique dentro e cole com Ctrl+V.

| Bloco do kit | Nome | Caminho personalizado | Endereço |
|---|---|---|---|
| 1 | Sheets | `sheets` | https://www.marcopolo.website/sheets |
| 2 | Privacy | `privacy` | https://www.marcopolo.website/privacy |
| 3 | Terms | `terms` | https://www.marcopolo.website/terms |
| 4 | Support | `support` | https://www.marcopolo.website/support |

Na página **Sheets**, troque cada `[imagem: 01-gantt-xx.png]` pela imagem da pasta `google-sites/imagens/`: apague o marcador e use **Inserir > Imagens > Fazer upload**.

## Imagem de cabeçalho (Sheets, Privacy, Terms e Support)

As imagens estão em `google-sites/cabecalhos/` (2400 × 800 px, sem texto: o Google Sites escreve o título da página por cima).

1. Abra a página no editor e passe o mouse sobre o cabeçalho (a faixa com o título).
2. Clique em **Alterar imagem > Fazer upload** e escolha `header-sheets.png`, `header-privacy.png`, `header-terms.png` ou `header-support.png`.
3. Em **Tipo de cabeçalho**, escolha **Banner** ou **Banner grande**.
4. Deixe o título alinhado à esquerda: o ícone fica no lado direito da imagem.

## 2. Rodapé

O Google exige link para a política de privacidade na página inicial. Em qualquer página, role até o fim, clique em **Adicionar rodapé** e cole o bloco 5 do kit. Ele aparece em todas as páginas.

## 3. Publicar e conferir

1. Clique em **Publicar**.
2. Abra os quatro endereços da tabela.
3. Teste também https://www.marcopolo.website/privacy/ (com barra no final), que é o formato usado nos links do menu do complemento. Se der erro, os links do app e do complemento precisam perder a barra final.

## 4. Search Console

Ao ligar o domínio ao Google Sites, `marcopolo.website` já foi verificado. Confira em https://search.google.com/search-console com a mesma conta do Google Cloud.

Nas telas do Google (consentimento OAuth e Marketplace SDK), use os endereços **sem barra final**, como na tabela.
