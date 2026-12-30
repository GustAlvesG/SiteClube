#!/usr/bin/env bash
# Prepara a VPS (Ubuntu 24.04) para o site do Clube. Rode UMA vez, como root:
#   sudo bash instalar.sh novo.clubedosfuncionarios.com.br email-do-administrador@exemplo.com
# Convive com outros sistemas: Node próprio em /opt/site-clube, porta interna 3100, banco e site do nginx só dele.
# Não mexe em firewall, em outros sites do nginx nem em outros bancos. Rodar de novo não apaga nada.
set -euo pipefail

DOMINIO=${1:-}; ADMIN_EMAIL=${2:-}
NODE_VERSION=24.24.0
APP=/opt/site-clube; DADOS=/var/lib/site-clube; BACKUP=/var/backups/site-clube; ENV_FILE=/etc/site-clube.env
AQUI=$(cd "$(dirname "$0")" && pwd)
parar() { echo "ERRO: $*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || parar "rode com sudo."
[[ $DOMINIO =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || parar "informe o domínio. Ex.: sudo bash instalar.sh novo.clube.com.br voce@clube.com.br"
[[ $ADMIN_EMAIL =~ ^[^@[:space:]\'\"]+@[^@[:space:]\'\"]+\.[a-z]{2,}$ ]] || parar "informe o e-mail do primeiro usuário do painel."
. /etc/os-release; [[ $ID == ubuntu && $VERSION_ID == 24.* ]] || parar "previsto para Ubuntu 24; aqui é ${PRETTY_NAME}."

# ---------- Conferências antes de instalar qualquer coisa ----------
LIVRE=$(df -BG --output=avail /opt | tail -1 | tr -dc 0-9)
(( LIVRE >= 10 )) || parar "só ${LIVRE} GB livres em /opt; são precisos pelo menos 10."
OCUPA80=$(ss -ltnpH 'sport = :80' | grep -v '"nginx"' || true)
[[ -z $OCUPA80 ]] || parar "a porta 80 já é usada por outro programa (não o nginx): ${OCUPA80}. É preciso decidir como os dois vão conviver."
if ! systemctl is-active -q site-clube 2>/dev/null; then
  [[ -z $(ss -ltnH 'sport = :3100') ]] || parar "a porta interna 3100 já está em uso."
fi

echo "==> Programas do sistema"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq nginx postgresql rsync curl xz-utils openssl certbot python3-certbot-nginx

echo "==> Node ${NODE_VERSION} (só para este site)"
id site-clube &>/dev/null || useradd --system --home-dir "$DADOS" --shell /usr/sbin/nologin site-clube
install -d -m 755 "$APP" "$APP/bin"
install -d -o site-clube -g site-clube -m 755 "$APP/releases"
install -d -o site-clube -g site-clube -m 750 "$DADOS" "$DADOS/media"
install -d -m 700 "$BACKUP"
if [[ $("$APP/node/bin/node" -v 2>/dev/null || true) != "v${NODE_VERSION}" ]]; then
  case $(uname -m) in x86_64) ARQ=x64 ;; aarch64) ARQ=arm64 ;; *) parar "arquitetura $(uname -m) não prevista." ;; esac
  TMP=$(mktemp -d); F="node-v${NODE_VERSION}-linux-${ARQ}.tar.xz"
  curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/${F}" -o "$TMP/$F"
  curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/SHASUMS256.txt" -o "$TMP/SHASUMS256.txt"
  (cd "$TMP" && grep " ${F}\$" SHASUMS256.txt | sha256sum -c -)
  install -d "$APP/node.novo"
  tar -xJf "$TMP/$F" -C "$APP/node.novo" --strip-components=1 --no-same-owner
  rm -rf "$APP/node"; mv "$APP/node.novo" "$APP/node"; rm -rf "$TMP"
fi

echo "==> Banco e configuração"
cd /
if [[ ! -f $ENV_FILE ]]; then
  SENHA_BANCO=$(openssl rand -hex 24); SENHA_ADMIN=$(openssl rand -hex 10)
  PORTA=$(runuser -u postgres -- psql -tAc 'show port')
  if [[ $(runuser -u postgres -- psql -tAc "select 1 from pg_roles where rolname='site_clube'") == 1 ]]; then
    runuser -u postgres -- psql -q <<<"alter role site_clube with login password '${SENHA_BANCO}';"
  else
    runuser -u postgres -- psql -q <<<"create role site_clube login password '${SENHA_BANCO}';"
  fi
  [[ $(runuser -u postgres -- psql -tAc "select 1 from pg_database where datname='site_clube'") == 1 ]] \
    || runuser -u postgres -- createdb -O site_clube -E UTF8 -T template0 site_clube
  install -o root -g site-clube -m 640 /dev/null "$ENV_FILE"
  cat > "$ENV_FILE" <<CONF
# Configuração do site do Clube. Explicação de cada item: .env.example. Mudou algo? Publique de novo.
DATABASE_URL=postgres://site_clube:${SENHA_BANCO}@127.0.0.1:${PORTA}/site_clube
PAYLOAD_SECRET=$(openssl rand -hex 32)
NEXT_PUBLIC_SITE_URL=https://${DOMINIO}
MEDIA_DIR=${DADOS}/media

ADMIN_NOME=Administrador
ADMIN_EMAIL=${ADMIN_EMAIL}
ADMIN_SENHA=${SENHA_ADMIN}

SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=
CONTATO_EMAIL=
OUVIDORIA_EMAIL=

YOUTUBE_API_KEY=
YOUTUBE_PLAYLIST_ID=

# Serviços do sócio: copie os valores do .env do site de reservas (docs/deploy-vps.md, Virada do cfcsn.com.br).
INTERNAL_LARA_API_URL=
INTERNAL_LARA_API_TOKEN=
LARA_SIGNATURE_API_TOKEN=
LARA_MINOR_TERMS_API_TOKEN=
NEXTAUTH_URL=https://${DOMINIO}
NEXTAUTH_SECRET=$(openssl rand -hex 32)
NEXT_PUBLIC_APP_URL=https://${DOMINIO}
INTERNAL_EREDE_CLIENT_ID=
INTERNAL_EREDE_SECRET_ID=
INTERNAL_EREDE_API_URL=
INTERNAL_EREDE_AUTH_URL=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=
WHATSAPP_WEBHOOK_SIGNING_SECRET=
HAL_WEBHOOK_UPSTREAM=
HAL_WEBHOOK_HOST=
NEXT_PUBLIC_REPLAY_MEDIA_MODE=
CONF
fi

echo "==> Serviço, backup e nginx"
install -m 755 "$AQUI/publicar.sh" "$AQUI/backup.sh" "$APP/bin/"
install -m 644 "$AQUI/site-clube.service" "$AQUI/site-clube-backup.service" "$AQUI/site-clube-backup.timer" /etc/systemd/system/
systemctl daemon-reload
systemctl enable -q site-clube.service
systemctl enable -q --now site-clube-backup.timer
# Domínio já atendido neste nginx (cfcsn.com.br, do site de reservas): não cria outro site, que o nginx ignoraria. A virada é manual (docs/deploy-vps.md).
JA_ATENDE=$(grep -RlE "^[[:space:]]*server_name[^;]*[[:space:]]${DOMINIO//./\\.}([[:space:];])" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | grep -v '/site-clube$' || true)
# Depois do certbot este arquivo contém o HTTPS: não sobrescrever.
if [[ -n $JA_ATENDE ]]; then
  echo "AVISO: ${DOMINIO} já é atendido por: ${JA_ATENDE}. Nginx não alterado."
elif [[ ! -f /etc/nginx/sites-available/site-clube ]]; then
  sed "s/__DOMINIO__/${DOMINIO}/g" "$AQUI/nginx.conf" > /etc/nginx/sites-available/site-clube
  ln -sfn /etc/nginx/sites-available/site-clube /etc/nginx/sites-enabled/site-clube
fi
nginx -t
systemctl reload-or-restart nginx

cat <<FIM

Servidor pronto. Se o domínio já era atendido por outro site, siga "Virada do cfcsn.com.br" em docs/deploy-vps.md. Senão, falta:
  1. Publicar:  no seu computador, deploy\\enviar.ps1 (docs/deploy-vps.md)
  2. HTTPS:     com o DNS de ${DOMINIO} apontando para cá, sudo certbot --nginx -d ${DOMINIO}
  3. Entrar em https://${DOMINIO}/admin com ${ADMIN_EMAIL}. Senha inicial: sudo grep ADMIN_SENHA ${ENV_FILE}
     Troque a senha no primeiro acesso e apague a linha ADMIN_SENHA do arquivo.
FIM
