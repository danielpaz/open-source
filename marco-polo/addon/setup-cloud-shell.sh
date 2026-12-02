#!/usr/bin/env bash
# Marco Polo Gantt — prepara o Google Cloud e o Apps Script a partir do Cloud Shell.
#
# Uso (no Cloud Shell, https://shell.cloud.google.com):
#   1. Envie o marcopolo-sheets-addon.zip pelo menu ⋮ > Upload.
#   2. unzip -o marcopolo-sheets-addon.zip -d marcopolo && cd marcopolo
#   3. bash setup-cloud-shell.sh            (ou: bash setup-cloud-shell.sh meu-id-de-projeto)
#
# O script pode ser rodado de novo sem problema: o que já existe é reaproveitado.
set -euo pipefail

APP_NAME="Marco Polo Gantt"
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/apps-script"
OUT="$HERE/google-cloud.txt"
STATE="$HERE/.marcopolo-project"   # lembra o ID escolhido, para uma nova execução não criar outro projeto
PROJECT_ID="${1:-}"
if [ -z "$PROJECT_ID" ] && [ -s "$STATE" ]; then PROJECT_ID="$(cat "$STATE")"; fi
PROJECT_ID="${PROJECT_ID:-marco-polo-gantt}"
CLASP_VERSION="2.4.2"

b=$'\e[1m'; g=$'\e[32m'; y=$'\e[33m'; r=$'\e[31m'; n=$'\e[0m'
step() { printf '\n%s▸ %s%s\n' "$b" "$1" "$n"; }
ok()   { printf '  %s✓%s %s\n' "$g" "$n" "$1"; }
warn() { printf '  %s!%s %s\n' "$y" "$n" "$1"; }
die()  { printf '\n%s✗ %s%s\n' "$r" "$1" "$n" >&2; exit 1; }
pause(){ printf '\n  %s%s%s\n  Pressione Enter para continuar… ' "$y" "$1" "$n"; read -r _; }
# o Google às vezes responde 429 (limite de pedidos por minuto); espera e tenta de novo
retry(){ local i; for i in 1 2 3 4 5; do "$@" && return 0; [ "$i" = 5 ] && return 1; warn "O Google pediu para esperar (tentativa $i de 5). Tentando de novo em $((i*15)) s…"; sleep $((i*15)); done; }

[ -f "$SRC/Code.gs" ] && [ -f "$SRC/App.html" ] && [ -f "$SRC/appsscript.json" ] || die "Não achei a pasta apps-script/ com Code.gs, App.html e appsscript.json. Rode o script de dentro da pasta descompactada."
command -v gcloud >/dev/null || die "gcloud não encontrado. Rode este script no Cloud Shell."
command -v npm >/dev/null || die "npm não encontrado. Rode este script no Cloud Shell."

# ---------- 1. conta ----------
step "1/6  Conta Google"
ACCOUNT="$(gcloud config get-value account 2>/dev/null || true)"
[ -n "$ACCOUNT" ] || die "Nenhuma conta ativa no Cloud Shell. Rode: gcloud auth login"
ok "Usando a conta $ACCOUNT"
warn "Esta conta será a dona do projeto no Google Cloud e do script. Use a mesma no Search Console e no Marketplace."

# ---------- 2. projeto ----------
step "2/6  Projeto no Google Cloud"
if gcloud projects describe "$PROJECT_ID" --format='value(projectId)' >/dev/null 2>&1; then
  ok "O projeto $PROJECT_ID já existe; vou reaproveitá-lo"
else
  if ! gcloud projects create "$PROJECT_ID" --name="$APP_NAME" 2>/tmp/mp-create.err; then
    sleep 5
    if gcloud projects describe "$PROJECT_ID" --format='value(projectId)' >/dev/null 2>&1; then
      warn "O gcloud avisou um erro depois de criar o projeto (em geral um limite passageiro do Google), mas o projeto existe."
    elif grep -qiE 'already (exists|in use)|not available|ALREADY_EXISTS' /tmp/mp-create.err; then
      PROJECT_ID="$PROJECT_ID-$(head -c 3 /dev/urandom | od -An -tx1 | tr -d ' \n')"
      warn "O ID pedido já é usado por outra conta; tentando $PROJECT_ID"
      gcloud projects create "$PROJECT_ID" --name="$APP_NAME"
    else
      cat /tmp/mp-create.err >&2; die "Não foi possível criar o projeto."
    fi
  fi
  ok "Projeto criado: $PROJECT_ID"
fi
echo "$PROJECT_ID" > "$STATE"
PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
gcloud config set project "$PROJECT_ID" >/dev/null 2>&1 || true
ok "Número do projeto: $PROJECT_NUMBER"

# ---------- 3. APIs ----------
step "3/6  APIs"
# --billing-project: conta os pedidos no seu projeto, e não no projeto compartilhado do gcloud (que estoura o limite com frequência)
retry gcloud services enable appsmarket-component.googleapis.com script.googleapis.com --project "$PROJECT_ID" --billing-project "$PROJECT_ID" || die "Não foi possível ativar as APIs. Ative-as no console e rode o script de novo:
  https://console.cloud.google.com/apis/library/appsmarket-component.googleapis.com?project=$PROJECT_ID
  https://console.cloud.google.com/apis/library/script.googleapis.com?project=$PROJECT_ID"
ok "Google Workspace Marketplace SDK ativado"
ok "Google Apps Script API ativada"

# ---------- 4. clasp ----------
step "4/6  Ferramenta clasp (envia o código para o Apps Script)"
# usa o clasp que já existir (o Cloud Shell traz a versão 3); só instala se não houver nenhum
if ! command -v clasp >/dev/null; then
  npm install -g "@google/clasp@$CLASP_VERSION" >/dev/null 2>&1 || npm install -g "@google/clasp@$CLASP_VERSION"
fi
ok "clasp $(clasp --version)"
pause "Abra https://script.google.com/home/usersettings e deixe \"Google Apps Script API\" ATIVADA (uma vez por conta)."
if [ -f "$HOME/.clasprc.json" ]; then
  ok "clasp já está conectado à sua conta"
else
  echo "  Agora o clasp vai mostrar um link. Abra, autorize com a conta $ACCOUNT e siga o que o clasp pedir."
  echo "  Se o navegador terminar numa página de erro em localhost, é esperado: copie o endereço inteiro"
  echo "  da barra (começa com http://localhost:8888/?code=…) e cole aqui."
  clasp login --no-localhost
  ok "clasp conectado"
fi

# ---------- 5. script ----------
step "5/6  Projeto no Apps Script"
cd "$SRC"
if [ -f .clasp.json ]; then
  ok "Já existe um script ligado a esta pasta; vou atualizá-lo"
else
  cp appsscript.json /tmp/mp-appsscript.json        # o "create" baixa um manifesto padrão por cima do nosso
  # logo depois de ativar a Apps Script API, o Google leva alguns minutos para liberá-la
  for i in 1 2 3 4 5 6; do
    if clasp create --type standalone --title "$APP_NAME" --rootDir . 2>&1 | tee /tmp/mp-clasp.out; [ -f .clasp.json ]; then break; fi
    grep -qi "not enabled the Apps Script API" /tmp/mp-clasp.out || die "O clasp não conseguiu criar o script (mensagem acima)."
    [ "$i" = 6 ] && die "A Apps Script API ainda não foi liberada. Confira em https://script.google.com/home/usersettings, espere alguns minutos e rode o script de novo."
    warn "A Apps Script API ainda está sendo liberada pelo Google. Tentando de novo em 1 minuto ($i de 5)…"; sleep 60
  done
  cp /tmp/mp-appsscript.json appsscript.json
  ok "Script criado"
fi
SCRIPT_ID="$(python3 -c 'import json;print(json.load(open(".clasp.json"))["scriptId"])')"
clasp push -f
ok "Código enviado: Code.gs, App.html e appsscript.json"
VERSION_OUT="$(clasp version "Marketplace $(date +%Y-%m-%d)")"
VERSION="$(printf '%s' "$VERSION_OUT" | grep -oE '[0-9]+' | tail -1)"
[ -n "$VERSION" ] || die "Não consegui ler o número da versão: $VERSION_OUT"
ok "Versão $VERSION criada"
cd "$HERE"

# ---------- 6. resumo ----------
step "6/6  Pronto. Faltam as telas que só existem no console"
cat > "$OUT" <<EOF
Marco Polo Gantt — dados do Google Cloud e do Apps Script
Gerado em $(date '+%Y-%m-%d %H:%M') pela conta $ACCOUNT

Projeto do Google Cloud
  ID:      $PROJECT_ID
  Número:  $PROJECT_NUMBER

Apps Script
  Script ID:  $SCRIPT_ID
  Versão:     $VERSION
  Editor:     https://script.google.com/d/$SCRIPT_ID/edit

Próximas telas (detalhes em CLOUD-SHELL.md)
  A. Ligar o script ao projeto:   Editor > Configurações do projeto > Projeto do Google Cloud > Alterar projeto > $PROJECT_NUMBER
  B. Testar o complemento:        Editor > Implantar > Testar implantações > Complemento do Editor > Planilhas
  C. Tela de consentimento OAuth: https://console.cloud.google.com/auth/branding?project=$PROJECT_ID
  D. Marketplace SDK (config.):   https://console.cloud.google.com/apis/api/appsmarket-component.googleapis.com/googleapps_sdk?project=$PROJECT_ID
  E. Marketplace SDK (listagem):  https://console.cloud.google.com/apis/api/appsmarket-component.googleapis.com/googleapps_sdk_publish?project=$PROJECT_ID
EOF
cat "$OUT"
printf '\n%sResumo salvo em %s%s\n' "$g" "$OUT" "$n"
