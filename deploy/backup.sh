#!/usr/bin/env bash
# Backup do banco e dos arquivos enviados. Roda todo dia às 3h (site-clube-backup.timer) e antes de cada publicação.
# Guarda 14 dias. As pastas de mídia usam hard links: foto que não mudou ocupa espaço uma vez só.
# ATENÇÃO: fica no mesmo disco. Copie /var/backups/site-clube para fora da VPS (docs/deploy-vps.md, Backup).
set -euo pipefail
umask 077
BASE=/var/backups/site-clube; DIAS=14; HOJE=$(date +%Y%m%d-%H%M%S); TMP="$BASE/.parcial-$HOJE"
trap 'rm -rf "$TMP"' EXIT
install -d -m 700 "$BASE" "$TMP"

cd /
runuser -u postgres -- pg_dump -Fc site_clube > "$TMP/banco.dump"
[[ -s $TMP/banco.dump ]] || { echo "ERRO: o backup do banco saiu vazio." >&2; exit 1; }

ULTIMO=$(find "$BASE" -mindepth 1 -maxdepth 1 -type d -name '20*' | sort | tail -1)
rsync -a ${ULTIMO:+--link-dest="$ULTIMO/media"} /var/lib/site-clube/media/ "$TMP/media/"
cp -p /etc/site-clube.env "$TMP/site-clube.env"
mv "$TMP" "$BASE/$HOJE"

find "$BASE" -mindepth 1 -maxdepth 1 -type d -name '20*' ! -name "$HOJE" -mtime +"$DIAS" -exec rm -rf {} +
echo "Backup: $BASE/$HOJE ($(du -sh "$BASE/$HOJE" | cut -f1))"
