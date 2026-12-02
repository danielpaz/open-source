# Marco Polo Gantt no Google Workspace Marketplace

Guia passo a passo para publicar o complemento do Google Sheets de forma **pública**. Siga na ordem: cada etapa depende da anterior.

## O que tem neste pacote

| Pasta | Conteúdo |
|---|---|
| `apps-script/` | O complemento: `Code.gs` (servidor), `App.html` (o Marco Polo dentro do Sheets) e `appsscript.json` (manifesto com os escopos) |
| `listagem/` | `LISTAGEM.md` com todos os textos em EN/PT/ES, justificativas dos escopos e roteiro do vídeo; ícones, banner e capturas de tela |
| `tests/` | Testes automáticos com uma planilha simulada (`node tests/run-tests.js`) |
| `google-sites/` e `GOOGLE-SITES.md` | Kit com o texto pronto para criar as páginas exigidas pelo Google no Google Sites, e o passo a passo |
| `setup-cloud-shell.sh` e `CLOUD-SHELL.md` | Script que cria o projeto no Google Cloud, ativa as APIs e envia o código para o Apps Script, rodando no Cloud Shell; e o guia das telas do console |

O site gerado em `dist/site/` traz as páginas que o Google exige: `/sheets` (página do complemento), `/privacy/`, `/terms/` e `/support/`.

## Como o complemento funciona

- Cada planilha é um **portfólio**. Cada projeto fica numa **aba** própria, uma linha por tarefa (colunas A a J visíveis, com o responsável em J; K e L ocultas, com o ID da tarefa e se ela está recolhida).
- A aba é identificada por um metadado do desenvolvedor, então o usuário pode renomeá-la ou movê-la sem perder o vínculo.
- Os ajustes dos projetos e do roadmap ficam nas propriedades da planilha. Idioma, tema e barra lateral ficam nas propriedades do usuário.
- O Marco Polo abre num diálogo do tamanho da tela (até 1400×880). Antes, uma janela pequena mede a tela, para o diálogo não ser cortado em notebooks.
- Escopos usados, os mais restritos possíveis:
  - `https://www.googleapis.com/auth/spreadsheets.currentonly`: só a planilha aberta.
  - `https://www.googleapis.com/auth/script.container.ui`: mostrar o diálogo.

---

## 1. Publicar o site

O site está no **Google Sites**. Siga o `GOOGLE-SITES.md`: ele cria as páginas `/sheets`, `/privacy`, `/terms` e `/support` colando o texto do kit em `google-sites/`.

**Revise a política de privacidade e os termos.** São rascunhos fiéis ao que o app faz hoje, mas não substituem a revisão de um advogado, inclusive quanto à LGPD. Os textos estão em `tools/site/content.py` (no repositório).

## 2. Verificar o domínio

1. Entre no [Google Search Console](https://search.google.com/search-console) com a **mesma conta Google** que vai ser dona do projeto no Google Cloud.
2. Adicione uma **propriedade de domínio** para `marcopolo.website` e confirme com o registro TXT no DNS.
3. Sem essa verificação, a tela de consentimento OAuth não é aprovada.

## 3. Criar o projeto no Apps Script

> **Atalho:** o `setup-cloud-shell.sh` faz as etapas 3, 5 (criação do projeto) e 6 automaticamente no Cloud Shell. Veja `CLOUD-SHELL.md`; depois continue na etapa 5.2.

**Opção A, pelo navegador:**

1. Em [script.google.com](https://script.google.com), crie um **Novo projeto** e dê o nome `Marco Polo Gantt`.
2. Em **Configurações do projeto** (engrenagem), marque **Mostrar arquivo de manifesto "appsscript.json" no editor**.
3. No editor:
   - Substitua o conteúdo de `Code.gs` pelo arquivo `apps-script/Code.gs`.
   - Substitua o conteúdo de `appsscript.json` pelo arquivo `apps-script/appsscript.json`.
   - Crie um arquivo **HTML** chamado exatamente `App` e cole o conteúdo de `apps-script/App.html`.
4. Salve.

**Opção B, pela linha de comando ([clasp](https://github.com/google/clasp)):**

```bash
npm install -g @google/clasp
clasp login
cd apps-script
clasp create --type standalone --title "Marco Polo Gantt"
clasp push
```

## 4. Testar antes de publicar

1. No editor do Apps Script, abra **Implantar > Testar implantações**.
2. Em **Tipo de aplicativo**, escolha **Complemento do Editor > Planilhas**. Clique em **Criar novo teste**:
   - Versão: **Código mais recente**;
   - Configuração: **Instalado e ativado**;
   - Documento de teste: uma planilha nova.
3. Clique em **Salvar teste** e depois em **Executar**. A planilha abre com o complemento instalado.
4. Na planilha, abra **Extensões > Marco Polo Gantt > Abrir o Marco Polo** e confira:
   - [ ] a tela de autorização mostra só as duas permissões;
   - [ ] **Criar projeto de exemplo** cria uma aba com uma linha por tarefa;
   - [ ] editar no Marco Polo atualiza a aba (o topo mostra "Salvo na planilha");
   - [ ] editar uma célula da aba e reabrir o Marco Polo mostra a mudança;
   - [ ] renomear e excluir um projeto renomeia e exclui a aba;
   - [ ] **Roadmap executivo** e **Guia do usuário** abrem direto nas telas certas;
   - [ ] o diálogo cabe na tela de um notebook.
5. Peça para outra pessoa testar numa cópia compartilhada da planilha.

## 5. Criar o projeto no Google Cloud

1. Em [console.cloud.google.com](https://console.cloud.google.com), crie um projeto, por exemplo `marco-polo-gantt`. Anote o **número do projeto**.
2. No Apps Script, em **Configurações do projeto > Projeto do Google Cloud Platform (GCP)**, clique em **Alterar projeto** e informe esse número.
3. No Google Cloud, abra **Google Auth Platform** (tela de consentimento OAuth) e preencha:
   - **Branding:**
     - Nome do app: `Marco Polo Gantt` (precisa ser idêntico ao nome da listagem);
     - E-mail de suporte: `marcopolo.website@proton.me`;
     - Logo: `listagem/icons/oauth-logo-120.png`;
     - Página inicial: `https://www.marcopolo.website/sheets`;
     - Política de privacidade: `https://www.marcopolo.website/privacy`;
     - Termos de serviço: `https://www.marcopolo.website/terms`;
     - Domínio autorizado: `marcopolo.website`;
     - E-mail de contato do desenvolvedor.
   - **Público-alvo:** Externo.
   - **Acesso a dados:** adicione os dois escopos do `appsscript.json`, e só eles.

## 6. Criar a versão publicada

1. No Apps Script, abra **Implantar > Nova implantação**, escolha o tipo **Complemento**, escreva uma descrição (por exemplo "Versão 1") e clique em **Implantar**.
2. Em **Implantar > Gerenciar implantações**, anote o **número da versão**.
3. Em **Configurações do projeto > IDs**, copie o **ID do script**.

## 7. Configurar o Google Workspace Marketplace SDK

1. No Google Cloud, em **APIs e serviços > Biblioteca**, ative o **Google Workspace Marketplace SDK**.
2. Abra o SDK e vá em **App Configuration**:
   - **App visibility:** **Public**. Essa escolha **não pode ser mudada depois**.
   - **Installation settings:** Individual + Admin install.
   - **App integration:** marque **Editor add-on > Sheets add-on**, cole o **Script ID** e informe a **Version**.
   - **OAuth scopes:** os mesmos dois escopos.
   - **Developer information:**
     - nome do desenvolvedor;
     - site: `https://www.marcopolo.website`;
     - e-mail;
     - **Trader status**, que é exigido pela lei de consumo da União Europeia e é uma decisão sua.
3. Salve.

## 8. Preencher a listagem (Store Listing)

1. Abra `listagem/LISTAGEM.md` e copie cada campo.
2. Cadastre os três idiomas em **Language** (inglês como padrão, português e espanhol).
3. Envie as imagens:
   - ícones de 32, 48, 96 e 128 px;
   - o banner de 220×140;
   - de 1 a 10 capturas por idioma, todas com 2560×1600.
4. Preencha os links de termos, privacidade e suporte, todos em `www.marcopolo.website`.
5. Clique em **Publish**. A listagem entra em **revisão do Google**, e os e-mails da revisão chegam no e-mail de desenvolvedor.

## 9. Pedir a verificação do OAuth

1. Em **Google Auth Platform > Central de verificação**, envie o app para verificação.
2. Cole as justificativas dos escopos que estão em `LISTAGEM.md`.
3. Se o Google considerar algum escopo sensível, ele pede um **vídeo de demonstração**. O `script.container.ui` já foi tratado como sensível em outros casos. O roteiro está em `LISTAGEM.md`: grave em inglês, mostre a tela de consentimento inteira e o uso de cada permissão.
4. Responda os e-mails do Google com objetividade. Cada resposta costuma levar alguns dias.
5. Enquanto a verificação não termina, os usuários podem ver o aviso "Este app não foi verificado".

## 10. Depois da aprovação

1. Copie o endereço da listagem no Marketplace e me envie: eu troco o "Em breve" da página `/sheets` pelo botão de instalação.
2. **Atualizações:** mude o código e abra **Implantar > Gerenciar implantações > Editar** (lápis). Em **Versão**, escolha **Nova versão** e clique em **Implantar**. Depois atualize o número da versão em **App Configuration** no Marketplace SDK.
   - **Não** crie uma "Nova implantação" nesse caso: ela gera outro ID e desativa os gatilhos da implantação anterior.
3. **Novos escopos:** se algum dia o complemento precisar de outro escopo, atualize o manifesto, o SDK e a tela de consentimento. Depois peça verificação de novo.

---

## Limitações conhecidas

- **Edição simultânea:** se duas pessoas salvarem o mesmo projeto ao mesmo tempo, vale o último salvamento. A planilha inteira não é sobrescrita, só a aba do projeto alterado.
- **Fechar com Esc:** o diálogo do Sheets fecha com Esc ou com o X. Uma alteração feita menos de meio segundo antes de fechar pode não ser salva.
- **Edições feitas direto na aba:** só aparecem no Marco Polo ao reabrir o diálogo ou usar **⋯ > Recarregar da planilha**.
- **Limite de tamanho dos ajustes:** os ajustes dos projetos e do roadmap ficam em propriedades da planilha, com limite de 9 KB cada. Isso é suficiente para dezenas de projetos, mas um portfólio muito grande com muitos ajustes pode passar do limite. Nesse caso o topo mostra "Não foi possível salvar".
- **Testes:** os testes automáticos usam uma simulação do Google Sheets. O teste real (etapa 4) continua necessário antes de publicar.
