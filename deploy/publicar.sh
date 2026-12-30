#!/usr/bin/env bash
# Publica uma versão do site. Normalmente chamado por deploy/enviar.ps1:
#   sudo /opt/site-clube/bin/publicar.sh /caminho/site.tgz
# Ordem: instala → backup → migração e carga → build → troca → teste. Se o teste falhar, volta à versão anterior.
set -euo pipefail

PACOTE=${1:-}; APP=/opt/site-clube; ENV_FILE=/etc/site-clube.env; PORTA=3100
parar() { echo "ERRO: $*" >&2; exit 1; }
[[ $EUID -eq 0 ]] || parar "rode com sudo."
[[ -f $PACOTE ]] || parar "pacote não encontrado: ${PACOTE}"
[[ -f $ENV_FILE ]] || parar "rode antes o instalar.sh."
exec 9>/run/lock/site-clube.lock; flock -n 9 || parar "já há uma publicação em andamento."
(( $(df -BG --output=avail "$APP" | tail -1 | tr -dc 0-9) >= 4 )) || parar "menos de 4 GB livres em disco."

NOVA="$APP/releases/$(date +%Y%m%d-%H%M%S)"
ANTERIOR=$(readlink -f "$APP/current" 2>/dev/null || true)
como_site() { runuser -u site-clube -- env -i PATH="$APP/node/bin:/usr/bin:/bin" HOME=/var/lib/site-clube LANG=C.UTF-8 NODE_OPTIONS=--max-old-space-size=2048 NEXT_TELEMETRY_DISABLED=1 "$@"; }
limpar() { [[ $(readlink -f "$APP/current" 2>/dev/null || true) == "$NOVA" ]] || rm -rf "$NOVA"; }
trap limpar EXIT

echo "==> Preparando $(basename "$NOVA")"
install -d -o site-clube -g site-clube "$NOVA"
tar -xzf "$PACOTE" -C "$NOVA" --no-same-owner
chown -R site-clube:site-clube "$NOVA"
# Next e Payload leem o .env da pasta; aqui ele aponta para a configuração do servidor.
ln -s "$ENV_FILE" "$NOVA/.env"
cd "$NOVA"
como_site npm ci --include=dev --no-audit --no-fund

if [[ -n $ANTERIOR ]]; then echo "==> Backup antes de mudar o banco"; "$APP/bin/backup.sh"; fi

echo "==> Banco"
como_site NODE_ENV=production npm run -s cms:migrar
como_site NODE_ENV=production npm run -s cms:carga

echo "==> Build"
como_site NODE_ENV=production npm run -s build

trocar() { ln -sfn "$1" "$APP/current.novo"; mv -T "$APP/current.novo" "$APP/current"; systemctl restart site-clube; }
no_ar() {
  for _ in $(seq 30); do
    curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:${PORTA}/" 2>/dev/null && curl -fsS -o /dev/null --max-time 10 "http://127.0.0.1:${PORTA}/admin/login" 2>/dev/null && return 0
    sleep 1
  done
  return 1
}
echo "==> Trocando a versão"
trocar "$NOVA"
if ! no_ar; then
  journalctl -u site-clube -n 40 --no-pager >&2 || true
  if [[ -n $ANTERIOR && -d $ANTERIOR ]]; then
    trocar "$ANTERIOR"
    parar "a versão nova não respondeu; a anterior voltou ao ar. As migrações do banco continuam aplicadas (docs/deploy-vps.md, Voltar atrás)."
  fi
  parar "a versão nova não respondeu. Veja o registro acima."
fi

# Scripts do servidor acompanham a versão publicada.
install -m 755 "$NOVA/deploy/backup.sh" "$APP/bin/backup.sh"
install -m 755 "$NOVA/deploy/publicar.sh" "$APP/bin/publicar.sh.novo" && mv "$APP/bin/publicar.sh.novo" "$APP/bin/publicar.sh"
# Guarda a versão atual e a anterior.
find "$APP/releases" -mindepth 1 -maxdepth 1 -type d ! -path "$NOVA" ! -path "${ANTERIOR:-/nenhuma}" -exec rm -rf {} +
echo "Publicado: $(basename "$NOVA")"
