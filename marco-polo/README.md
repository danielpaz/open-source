# Marco Polo

Project management with Gantt charts, milestones, dependencies, critical path, portfolios and executive roadmaps.
Gestão de projetos com gráfico de Gantt, marcos, dependências, caminho crítico, portfólios e roadmaps executivos.

**Site:** https://www.marcopolo.website · **Contato:** marcopolo.website@proton.me

## Versões

| Pasta | O que é |
|---|---|
| [`standalone/`](standalone/) | `marcopolo.html`: o app inteiro num único arquivo. Funciona offline, sem nenhuma dependência externa; os dados ficam no navegador. |
| [`addon/`](addon/) | Complemento do Google Sheets (**Marco Polo Gantt**): cada planilha é um portfólio e cada aba, um projeto. |
| [`src/`](src/) e [`tools/`](tools/) | O código-fonte e os scripts que geram as duas versões, a marca, o material do Marketplace e o site. |
| [`brand/`](brand/) | Logo, símbolo, favicons e ícones de app. |

## Versão autocontida

Abra `standalone/marcopolo.html` em qualquer navegador moderno, inclusive direto do disco. Fontes, ícones e código vão embutidos no arquivo.

## Complemento do Google Sheets

```
addon/
├── apps-script/          código do complemento (Code.gs, App.html, appsscript.json)
├── setup-cloud-shell.sh  cria o projeto no Google Cloud e envia o código ao Apps Script
├── CLOUD-SHELL.md        como rodar o script e preencher as telas do console
├── PUBLICAR.md           passo a passo até a publicação no Google Workspace Marketplace
├── listagem/             textos (EN/PT/ES), ícones, banner e capturas para a listagem
└── tests/                testes com uma planilha simulada
```

Para preparar o Google Cloud e o Apps Script, abra o [Cloud Shell](https://shell.cloud.google.com) e rode:

```bash
git clone https://github.com/danielpaz/marco-polo.git && cd marco-polo/addon && bash setup-cloud-shell.sh
```

Depois siga o [`CLOUD-SHELL.md`](addon/CLOUD-SHELL.md) para as telas do console e o [`PUBLICAR.md`](addon/PUBLICAR.md) até a publicação.

Escopos usados: `spreadsheets.currentonly` (só a planilha aberta) e `script.container.ui` (o diálogo do app).


## Desenvolvimento

Edite os arquivos de `src/` (e `addon/apps-script/Code.gs`) e gere tudo de novo:

```bash
npm install
pip install -r tools/requirements.txt
npm run build        # versões, marca, listagem, site em dist/site e testes
npm test             # só os testes do complemento
```

Detalhes em [`tools/README.md`](tools/README.md).

## Recursos

- Gráfico de Gantt com ajuste de datas por arrastar, tarefas-mãe e subtarefas com numeração EAP
- Dependências término-início com reprogramação automática, caminho crítico e folga
- Marcos
- Portfólios com vários projetos e visão consolidada
- Roadmap executivo gerado automaticamente, editável antes de exportar
- Exportação em PNG e CSV, importação de CSV
- Guia do usuário integrado, tema claro e escuro, inglês, português e espanhol

## Licença

Código sob a licença [MIT](LICENSE). As fontes embutidas (Instrument Sans e IBM Plex Mono) seguem a SIL Open Font License 1.1; veja [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
