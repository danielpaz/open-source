# Colocar o Marco Polo Gantt no Google Cloud

O script `setup-cloud-shell.sh` faz a parte automatizável:
- cria o projeto no Google Cloud;
- ativa o **Google Workspace Marketplace SDK** e a **Apps Script API**;
- cria o script no Apps Script, envia o código e gera a versão que o Marketplace pede.

Ele roda no **Cloud Shell**, o terminal do Google Cloud que abre no seu navegador já logado na sua conta. Nenhuma senha ou credencial sai da sua conta.

## Antes de começar

- Use **a mesma conta Google** em tudo: Cloud Shell, Apps Script, Search Console e Marketplace.
- O script pode rodar agora. A **tela de consentimento** (passo C) só é aprovada depois que o site estiver no ar e o domínio `marcopolo.website` estiver verificado no Search Console (etapas 1 e 2 do `PUBLICAR.md`).

## 1. Rodar o script (5 minutos)

1. Abra o [Cloud Shell](https://shell.cloud.google.com) e aceite os termos, se for a primeira vez.
2. No menu **⋮ > Upload**, envie o `marcopolo-sheets-addon.zip`.
3. Rode:

   ```bash
   unzip -o marcopolo-sheets-addon.zip -d marcopolo && cd marcopolo
   bash setup-cloud-shell.sh
   ```

4. O script para duas vezes e pede uma ação sua:
   - **Ativar a Apps Script API na sua conta:** abra https://script.google.com/home/usersettings, ative **Google Apps Script API** e volte ao terminal com Enter.
   - **Autorizar o clasp:** abra o link que ele mostrar e autorize. Se o navegador terminar numa página de erro em `localhost`, isso é esperado: copie o endereço inteiro da barra e cole no terminal.
5. No fim, ele mostra e salva em `google-cloud.txt`:
   - o **ID** e o **número** do projeto;
   - o **Script ID** e a **versão**;
   - os links das telas abaixo.

Se o ID `marco-polo-gantt` já for usado por outra conta, o script acrescenta um sufixo e avisa. Pode rodar de novo quando quiser: ele reaproveita o mesmo projeto e o mesmo script.

## 2. Telas que só existem no console

Os links exatos, já com o seu projeto, estão no `google-cloud.txt`.

### A. Ligar o script ao projeto

1. Abra o editor do script.
2. Vá em **Configurações do projeto (⚙) > Projeto do Google Cloud Platform (GCP) > Alterar projeto**.
3. Cole o **número** do projeto e confirme.

### B. Testar o complemento

1. No editor, abra **Implantar > Testar implantações > Tipo de aplicativo: Complemento do Editor > Planilhas > Criar novo teste**.
2. Escolha **Código mais recente** e **Instalado e ativado**, e selecione uma planilha nova.
3. Clique em **Executar** e siga a lista de verificação da etapa 4 do `PUBLICAR.md`.

### C. Tela de consentimento OAuth (Google Auth Platform)

| Campo | Valor |
|---|---|
| Nome do app | `Marco Polo Gantt` |
| E-mail de suporte do usuário | `marcopolo.website@proton.me` |
| Logo | `listagem/icons/oauth-logo-120.png` |
| Público-alvo | **Externo** |
| Página inicial do app | `https://www.marcopolo.website/sheets` |
| Política de privacidade | `https://www.marcopolo.website/privacy` |
| Termos de serviço | `https://www.marcopolo.website/terms` |
| Domínios autorizados | `marcopolo.website` |
| Contato do desenvolvedor | seu e-mail |
| Acesso a dados (escopos) | `https://www.googleapis.com/auth/spreadsheets.currentonly` e `https://www.googleapis.com/auth/script.container.ui`, só esses dois |

### D. Marketplace SDK: App Configuration

| Campo | Valor |
|---|---|
| App visibility | **Public**. Não pode ser mudado depois de salvo. |
| Installation settings | Individual + Admin install |
| App integration | **Editor add-on > Sheets add-on** |
| Script ID | o do `google-cloud.txt` |
| Version | a do `google-cloud.txt` |
| OAuth scopes | os mesmos dois escopos acima |
| Developer name / website / email | seu nome (ou "Marco Polo"), `https://www.marcopolo.website`, seu e-mail |
| Trader status | decisão sua; é exigido pela lei de consumo da União Europeia |

### E. Marketplace SDK: Store Listing

Copie os campos de `listagem/LISTAGEM.md` e envie as imagens da pasta `listagem/`. Depois clique em **Publish** para enviar à revisão e peça a verificação do OAuth (etapa 9 do `PUBLICAR.md`).

## Se algo der errado

| Mensagem | O que fazer |
|---|---|
| `User has not enabled the Apps Script API` | Ative em https://script.google.com/home/usersettings e rode o script de novo. |
| Erro de permissão ao criar o projeto | Contas de empresa podem bloquear a criação de projetos. Use uma conta pessoal ou peça ao administrador. |
| `clasp` pede login de novo | Rode `clasp logout` e depois o script outra vez. |
| Mudou o código depois | Rode o script de novo: ele envia o código e cria uma versão nova. Depois atualize o número da **Version** no passo D. |
