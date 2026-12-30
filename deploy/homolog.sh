#!/usr/bin/env bash
# Homologação do site unificado em https://cfcsn.com.br/homolog, no lugar da homologação do clubeel (espacos-homolog, porta 3001).
# Roda no servidor, com sudo. Passo a passo: docs/homologacao.md.
#   homolog.sh levantamento        só leitura: confere o servidor
#   homolog.sh preparar            banco, Node, usuário, configuração e serviço próprios (não toca no nginx)
#   homolog.sh publicar site.tgz   instala, migra o banco, gera e troca a versão (chamado por deploy/homolog.ps1)
#   homolog.sh virar               /homolog passa a abrir o site novo; a homologação antiga para, mas fica guardada
#   homolog.sh verificar           confere o que está no ar
#   homolog.sh voltar              /homolog volta a abrir a homologação antiga
#
# Garantias: não altera pasta, .env nem serviço da produção; nunca mostra valores do .env; edição do nginx tem cópia
# fora de /etc/nginx e é desfeita se o teste falhar; pagamento e webhook do WhatsApp ficam desligados.
set -Eeuo pipefail

DOMINIO=cfcsn.com.br; BASE=/homolog
SERVICO=site-clube-homolog; USUARIO=clube-hml; PORTA=3101; BANCO=site_clube_homolog
APP=/opt/site-clube-homolog; DADOS=/var/lib/site-clube-homolog; ENV_FILE=/etc/site-clube-homolog.env
COPIAS=/root/backup-homolog/site-unificado
NODE_VERSION=24.24.0
DESLIGAR_PAGAMENTO=1                # 0 = copia as credenciais da eRede: as cobranças passam a ser REAIS
MEMORIA_SERVICO=1200M; MEMORIA_BUILD=3500M; HEAP_BUILD_MB=1536

ANTIGO_SERVICO=espacos-homolog; ANTIGO_ENV=/opt/espacos-homolog/.env; ANTIGO_PORTA=3001
PROD_SERVICO=nextjs-app; PROD_DIR=/opt/nextjs-app; PROD_PORTA=3000
SNIPPET=/etc/nginx/snippets/cfcsn-homolog.conf
SNIPPET_PROXY=/etc/nginx/snippets/cfcsn-homolog-proxy.conf
HTPASSWD=/etc/nginx/.htpasswd-homolog
CA_ORIGEM=/etc/ssl/cloudflare/origin_ca_rsa_root.pem
ZONA=appzone                        # limite de acessos já existente no nginx; sem a zona, fica sem limite

UNIT=/etc/systemd/system/${SERVICO}.service
URL="https://${DOMINIO}${BASE}"
export NO_PROXY="127.0.0.1,localhost,${DOMINIO}" no_proxy="127.0.0.1,localhost,${DOMINIO}"

ok()    { printf '  [ok] %s\n' "$*"; }
info()  { printf '  [..] %s\n' "$*"; }
aviso() { printf '  [!!] %s\n' "$*"; }
falha() { printf '\n  [XX] %s\n\n' "$*" >&2; exit 1; }
secao() { printf '\n=== %s ===\n' "$*"; }
confirmar() { local r; read -rp "  >> $1 [s/N] " r || true; [[ $r =~ ^[sS]$ ]]; }
# Lê a entrada inteira: com pipefail, "cmd | grep -q" pode falhar mesmo encontrando.
contem() { grep -c "$@" >/dev/null; }
livre_mb() { awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo; }
disco_gb() { df -BG --output=avail /opt | tail -1 | tr -dc 0-9; }
escutando() { ss -ltnH "sport = :$1" | contem .; }
codigo() { curl -s --noproxy '*' -o /dev/null -w '%{http_code}' --max-time 20 "$1" || true; }
publico() { curl -sS --noproxy '*' -o /dev/null -w '%{http_code}' --max-time 20 --resolve "${DOMINIO}:443:127.0.0.1" --cacert "$CA_ORIGEM" "https://${DOMINIO}$1" 2>/dev/null || true; }
sql() { (cd / && runuser -u postgres -- psql -v ON_ERROR_STOP=1 -tAq "$@"); }
no_ar() {
  for _ in $(seq 40); do
    [[ $(codigo "http://127.0.0.1:${PORTA}${BASE}") == 200 && $(codigo "http://127.0.0.1:${PORTA}${BASE}/admin/login") == 200 ]] && return 0
    sleep 1
  done
  return 1
}
# npm e build como o usuário da homologação, num grupo com limite: se estourar a memória, cai só o build.
limitado() {
  local cpus; cpus=$(nproc)
  systemd-run --quiet --scope -p MemoryMax="$MEMORIA_BUILD" -p CPUQuota="$(( cpus > 1 ? (cpus - 1) * 100 : 100 ))%" -- \
    runuser -u "$USUARIO" -- env -i PATH="$APP/node/bin:/usr/bin:/bin" HOME="$DADOS" LANG=C.UTF-8 \
    NODE_OPTIONS="--max-old-space-size=${HEAP_BUILD_MB}" NEXT_TELEMETRY_DISABLED=1 nice -n 10 "$@"
}
do_env_antigo() {
  # Valor de uma variável do .env antigo, sem aspas. Uso interno: nunca vai para a tela.
  { grep -E "^[[:space:]]*(export[[:space:]]+)?$1=" "$ANTIGO_ENV" || true; } | tail -1 | sed -E "s/^[^=]*=//; s/^\"(.*)\"\$/\1/; s/^'(.*)'\$/\1/"
}

cmd_levantamento() {
  set +e
  secao "Servidor"
  . /etc/os-release; echo "  ${PRETTY_NAME}, $(nproc) CPU(s)"; free -h; df -h /opt | tail -1
  (( $(livre_mb) >= 3000 )) && ok "Memória disponível: $(livre_mb) MB" || aviso "Memória disponível: $(livre_mb) MB. O build pode pedir até 3 GB."
  (( $(disco_gb) >= 8 )) && ok "Disco: $(disco_gb) GB livres" || aviso "Disco: $(disco_gb) GB livres (recomendado: 8)"
  secao "Hoje"
  for s in "$PROD_SERVICO" "$ANTIGO_SERVICO" "$SERVICO" postgresql; do info "$s: $(systemctl is-active "$s" 2>/dev/null)"; done
  [[ -f $ANTIGO_ENV ]] && ok "$ANTIGO_ENV existe" || aviso "$ANTIGO_ENV não existe: não há de onde copiar as chaves do Lara"
  for f in "$SNIPPET" "$SNIPPET_PROXY" "$HTPASSWD"; do [[ -s $f ]] && ok "$f existe" || aviso "$f não existe"; done
  nginx -T 2>/dev/null | contem "include ${SNIPPET}" && ok "O site do nginx usa $SNIPPET" || aviso "O nginx não usa $SNIPPET"
  escutando "$PORTA" && info "Porta $PORTA em uso (normal se a homologação nova já estiver no ar)" || ok "Porta $PORTA livre"
  info "Produção: $(publico /login) em /login. Homologação sem senha: $(publico "$BASE/login") (esperado 401)"
}

cmd_preparar() {
  secao "Conferências"
  [[ -f $ANTIGO_ENV ]] || falha "$ANTIGO_ENV não existe: é dele que saem as chaves do Lara."
  [[ -f $SNIPPET && -f $SNIPPET_PROXY && -s $HTPASSWD ]] || falha "A homologação antiga não está no nginx como esperado. Rode: $0 levantamento"
  systemctl is-active -q "$SERVICO" || ! escutando "$PORTA" || falha "A porta $PORTA está ocupada por outro programa."
  (( $(disco_gb) >= 8 )) || falha "Só $(disco_gb) GB livres em /opt; são precisos 8."
  cat <<FIM

  Vai criar, sem mexer na produção nem no nginx:
    pacotes    PostgreSQL, rsync, curl e xz, se faltarem
    usuário    ${USUARIO} (sem acesso ao terminal)
    pastas     ${APP} e ${DADOS}
    banco      ${BANCO}
    config     ${ENV_FILE}, com as chaves do Lara da homologação antiga
    serviço    ${SERVICO}, só em 127.0.0.1:${PORTA}
    pagamento  $([[ $DESLIGAR_PAGAMENTO == 1 ]] && echo desligado || echo 'LIGADO: cobranças REAIS')
FIM
  confirmar "Prosseguir?" || falha "Cancelado. Nada foi feito."

  secao "Pacotes e Node ${NODE_VERSION}"
  export DEBIAN_FRONTEND=noninteractive
  local falta=() p
  for p in postgresql rsync curl xz-utils openssl; do dpkg -s "$p" &>/dev/null || falta+=("$p"); done
  if (( ${#falta[@]} )); then apt-get update -q; apt-get install -yq --no-upgrade "${falta[@]}"; fi
  systemctl enable -q --now postgresql
  id "$USUARIO" &>/dev/null || useradd --system --home-dir "$DADOS" --shell /usr/sbin/nologin "$USUARIO"
  install -d -m 755 "$APP"
  install -d -o "$USUARIO" -g "$USUARIO" -m 750 "$APP/releases" "$DADOS" "$DADOS/media"
  if [[ $("$APP/node/bin/node" -v 2>/dev/null || true) != "v${NODE_VERSION}" ]]; then
    local arq tmp f
    case $(uname -m) in x86_64) arq=x64 ;; aarch64) arq=arm64 ;; *) falha "Arquitetura $(uname -m) não prevista." ;; esac
    tmp=$(mktemp -d); f="node-v${NODE_VERSION}-linux-${arq}.tar.xz"
    curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/${f}" -o "$tmp/$f"
    curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
    (cd "$tmp" && grep " ${f}\$" SHASUMS256.txt | sha256sum -c -)
    rm -rf "$APP/node.novo"; install -d "$APP/node.novo"
    tar -xJf "$tmp/$f" -C "$APP/node.novo" --strip-components=1 --no-same-owner
    rm -rf "$APP/node"; mv "$APP/node.novo" "$APP/node"; rm -rf "$tmp"
  fi
  ok "Node $("$APP/node/bin/node" -v)"

  secao "Banco e configuração"
  if [[ -f $ENV_FILE ]]; then
    ok "$ENV_FILE já existe: mantido"
  else
    local senha v tmp_env; senha=$(openssl rand -hex 24)
    if [[ $(sql -c "select 1 from pg_roles where rolname='${BANCO}'") == 1 ]]; then sql <<<"alter role ${BANCO} with login password '${senha}';"
    else sql <<<"create role ${BANCO} login password '${senha}';"; fi
    [[ $(sql -c "select 1 from pg_database where datname='${BANCO}'") == 1 ]] || (cd / && runuser -u postgres -- createdb -O "$BANCO" -E UTF8 -T template0 "$BANCO")
    tmp_env=$(mktemp "${ENV_FILE}.XXXXXX"); chmod 600 "$tmp_env"
    {
      echo "# Homologação do site do Clube (${URL}). Explicação de cada item: .env.example. Mudou algo? Publique de novo."
      echo "DATABASE_URL=postgres://${BANCO}:${senha}@127.0.0.1:$(sql -c 'show port')/${BANCO}"
      echo "PAYLOAD_SECRET=$(openssl rand -hex 32)"
      echo "NEXT_PUBLIC_BASE_PATH=${BASE}"
      echo "NEXT_PUBLIC_SITE_URL=${URL}"
      echo "NEXT_PUBLIC_APP_URL=${URL}"
      echo "NEXTAUTH_URL=${URL}/api/auth"
      echo "NEXTAUTH_SECRET=$(openssl rand -hex 32)"
      echo "MEDIA_DIR=${DADOS}/media"
      echo "ADMIN_NOME=Administrador"
      echo "ADMIN_EMAIL=homolog@${DOMINIO}"
      echo "ADMIN_SENHA=$(openssl rand -hex 10)"
      echo "# Lara: os mesmos valores da homologação antiga."
      for v in INTERNAL_LARA_API_URL INTERNAL_LARA_API_TOKEN LARA_SIGNATURE_API_TOKEN LARA_MINOR_TERMS_API_TOKEN NEXT_PUBLIC_REPLAY_MEDIA_MODE INTERNAL_EREDE_API_URL INTERNAL_EREDE_AUTH_URL; do
        printf "%s='%s'\n" "$v" "$(do_env_antigo "$v")"
      done
      echo "# eRede vazia = pagamento desligado. WhatsApp vazio = webhook desligado (os webhooks apontam para a produção)."
      for v in INTERNAL_EREDE_CLIENT_ID INTERNAL_EREDE_SECRET_ID; do
        if [[ $DESLIGAR_PAGAMENTO == 1 ]]; then echo "$v="; else printf "%s='%s'\n" "$v" "$(do_env_antigo "$v")"; fi
      done
      printf '%s\n' WHATSAPP_WEBHOOK_VERIFY_TOKEN= WHATSAPP_WEBHOOK_SIGNING_SECRET= HAL_WEBHOOK_UPSTREAM= HAL_WEBHOOK_HOST=
    } > "$tmp_env"
    chown "root:${USUARIO}" "$tmp_env"; chmod 640 "$tmp_env"; mv "$tmp_env" "$ENV_FILE"
    ok "$ENV_FILE criado"
  fi
  for v in INTERNAL_LARA_API_URL INTERNAL_LARA_API_TOKEN LARA_SIGNATURE_API_TOKEN LARA_MINOR_TERMS_API_TOKEN; do
    grep -qE "^${v}='?[^']" "$ENV_FILE" || aviso "$v está vazia: o serviço que depende dela não vai funcionar"
  done

  secao "Serviço"
  cat > "$UNIT" <<FIM
# Gerado por deploy/homolog.sh
[Unit]
Description=Site do Clube - homologacao (${BASE})
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
User=${USUARIO}
Group=${USUARIO}
WorkingDirectory=${APP}/current
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 TZ=America/Sao_Paulo
ExecStart=${APP}/node/bin/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ${PORTA}
Restart=always
RestartSec=5
# A homologação não pode tirar recurso da produção.
MemoryMax=${MEMORIA_SERVICO}
CPUQuota=100%
Nice=5
UMask=0027
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=${DADOS} ${APP}/releases
InaccessiblePaths=-${PROD_DIR} -/opt/site-clube -/etc/site-clube.env

[Install]
WantedBy=multi-user.target
FIM
  systemctl daemon-reload
  systemctl enable -q "$SERVICO"
  ok "Pronto. Falta publicar: no seu computador, .\\deploy\\homolog.ps1 usuario@servidor"
}

cmd_publicar() {
  local pacote=${1:-} nova anterior
  [[ -f $pacote ]] || falha "Pacote não encontrado: ${pacote:-(não informado)}"
  [[ -f $ENV_FILE && -f $UNIT ]] || falha "Rode antes: sudo bash $0 preparar"
  grep -qx "NEXT_PUBLIC_BASE_PATH=${BASE}" "$ENV_FILE" || falha "$ENV_FILE sem NEXT_PUBLIC_BASE_PATH=${BASE}"
  exec 9>/run/lock/site-clube-homolog.lock; flock -n 9 || falha "Já há uma publicação em andamento."
  (( $(disco_gb) >= 4 )) || falha "Menos de 4 GB livres em disco."
  (( $(livre_mb) >= 3000 )) || aviso "Memória disponível: $(livre_mb) MB. Se o build cair, só ele cai: a produção continua."

  nova="$APP/releases/$(date +%Y%m%d-%H%M%S)"; anterior=$(readlink -f "$APP/current" 2>/dev/null || true)
  [[ -d $anterior ]] || anterior=""
  # shellcheck disable=SC2064
  trap "[[ \$(readlink -f '$APP/current' 2>/dev/null) == '$nova' ]] || rm -rf '$nova'" EXIT

  secao "Preparando $(basename "$nova")"
  install -d -o "$USUARIO" -g "$USUARIO" -m 750 "$nova"
  tar -xzf "$pacote" -C "$nova" --no-same-owner
  chown -R "$USUARIO:$USUARIO" "$nova"
  ln -s "$ENV_FILE" "$nova/.env"
  cd "$nova"
  limitado npm ci --include=dev --no-audit --no-fund

  secao "Banco"
  if [[ -n $anterior ]]; then
    install -d -m 700 "$COPIAS"; (cd / && runuser -u postgres -- pg_dump -Fc "$BANCO") > "$COPIAS/banco.dump"
    ok "Cópia do banco antes da mudança: $COPIAS/banco.dump"
  fi
  limitado env NODE_ENV=production npm run -s cms:migrar
  limitado env NODE_ENV=production npm run -s cms:carga

  secao "Build"
  limitado env NODE_ENV=production npm run -s build
  grep -qE "\"basePath\": ?\"${BASE}\"" .next/routes-manifest.json || falha "O build saiu sem o prefixo ${BASE}. Nada foi trocado."

  secao "Trocando a versão"
  trocar() { ln -sfn "$1" "$APP/current.novo"; mv -T "$APP/current.novo" "$APP/current"; systemctl restart "$SERVICO"; }
  trocar "$nova"
  if ! no_ar; then
    journalctl -u "$SERVICO" -n 40 --no-pager >&2 || true
    if [[ -n $anterior ]]; then trocar "$anterior"; falha "A versão nova não respondeu; a anterior voltou."; fi
    systemctl stop "$SERVICO"; falha "A versão nova não respondeu (registro acima). A produção não foi tocada."
  fi
  find "$APP/releases" -mindepth 1 -maxdepth 1 -type d ! -path "$nova" ! -path "${anterior:-/nenhuma}" -exec rm -rf {} +
  ok "Publicado: $(basename "$nova")"
  grep -q "127.0.0.1:${PORTA};" "$SNIPPET_PROXY" 2>/dev/null || info "${URL} ainda abre a homologação antiga. Para trocar: sudo bash $0 virar"
}

gera_proxy() {
  cat <<FIM
# Gerado por deploy/homolog.sh do site do Clube: homologação (127.0.0.1:${PORTA})
auth_basic "Homologacao - acesso restrito";
auth_basic_user_file ${HTPASSWD};
proxy_pass http://127.0.0.1:${PORTA};
proxy_http_version 1.1;
proxy_set_header Connection "";
proxy_set_header Host \$host;
# IP real do visitante: a assinatura grava no documento e os limites de envio confiam nele.
proxy_set_header X-Real-IP \$remote_addr;
proxy_set_header X-Forwarded-For \$remote_addr;
proxy_set_header X-Forwarded-Host \$host;
proxy_set_header X-Forwarded-Proto \$scheme;
# A senha do nginx não chega ao site.
proxy_set_header Authorization "";
proxy_read_timeout 120s;
proxy_redirect http://localhost:${PORTA}/  https://\$host/;
proxy_redirect https://localhost:${PORTA}/ https://\$host/;
proxy_redirect http://127.0.0.1:${PORTA}/  https://\$host/;
proxy_redirect https://127.0.0.1:${PORTA}/ https://\$host/;
# Os demais cabeçalhos de segurança saem do site (next.config.ts); repetidos aqui, bloqueariam a câmera e a prévia do painel.
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Robots-Tag "noindex, nofollow" always;
FIM
}
gera_locations() {
  local limite="" limite_arquivos=""
  if nginx -T 2>/dev/null | contem -E "limit_req_zone[^;]*zone=${ZONA}:"; then limite="limit_req zone=${ZONA} burst=100 nodelay;"; limite_arquivos="limit_req zone=${ZONA} burst=300 nodelay;"; fi
  cat <<FIM
# Gerado por deploy/homolog.sh do site do Clube: homologação em ${BASE}
location = ${BASE} {
    ${limite}
    include ${SNIPPET_PROXY};
}
location ^~ ${BASE}/ {
    ${limite}
    # O painel envia arquivos de até 40 MB.
    client_max_body_size 45m;
    include ${SNIPPET_PROXY};
}
# Arquivos do site e imagens reduzidas: muitos por página, limite mais folgado (não zero: aqui também se tentaria adivinhar a senha).
location ^~ ${BASE}/_next/ {
    ${limite_arquivos}
    include ${SNIPPET_PROXY};
}
FIM
}

cmd_virar() {
  no_ar || falha "O site novo não responde em 127.0.0.1:${PORTA}${BASE}. Publique antes."
  [[ -f $SNIPPET && -f $SNIPPET_PROXY && -s $HTPASSWD ]] || falha "Arquivos da homologação não encontrados no nginx. Rode: $0 levantamento"
  nginx -T 2>/dev/null | contem "include ${SNIPPET}" || falha "O site do nginx não inclui $SNIPPET. Nada foi alterado."
  nginx -t 2>/dev/null || falha "O nginx já está com erro antes da mudança: sudo nginx -t"
  local prod; prod=$(publico /login)
  if ! grep -q "127.0.0.1:${PORTA};" "$SNIPPET_PROXY"; then
    install -d -m 700 "$COPIAS"
    cp -p "$SNIPPET" "$SNIPPET_PROXY" "$COPIAS/"; ok "Cópia dos arquivos atuais em $COPIAS"
  fi
  [[ -f $COPIAS/$(basename "$SNIPPET") && -f $COPIAS/$(basename "$SNIPPET_PROXY") ]] || falha "Sem a cópia da homologação antiga em $COPIAS. Nada foi alterado."
  confirmar "${URL} passa a abrir o site novo. Prosseguir?" || falha "Cancelado. Nada foi alterado."

  local dir; dir=$(mktemp -d); cp -p "$SNIPPET" "$SNIPPET_PROXY" "$dir/"
  local novo_proxy novo_loc; novo_proxy=$(gera_proxy); novo_loc=$(gera_locations)
  printf '%s\n' "$novo_proxy" > "$SNIPPET_PROXY"; printf '%s\n' "$novo_loc" > "$SNIPPET"
  if ! nginx -t; then
    cp -p "$dir/$(basename "$SNIPPET")" "$SNIPPET"; cp -p "$dir/$(basename "$SNIPPET_PROXY")" "$SNIPPET_PROXY"
    falha "nginx -t falhou. A alteração foi desfeita; nada mudou no ar."
  fi
  rm -rf "$dir"
  systemctl reload nginx; sleep 3; ok "nginx recarregado"
  systemctl disable -q --now "$ANTIGO_SERVICO" 2>/dev/null && ok "$ANTIGO_SERVICO parado (guardado para o comando voltar)" || aviso "$ANTIGO_SERVICO não estava ativo"
  [[ $(publico /login) == "$prod" ]] && ok "Produção igual a antes (${prod})" || aviso "A produção respondia ${prod} em /login e agora responde $(publico /login)"
  cmd_verificar
}

cmd_verificar() {
  set +e
  local c p
  esperar() { [[ $2 == "$3" ]] && ok "$1 -> $2" || aviso "$1 -> $2 (esperado $3)"; }
  secao "Produção"
  systemctl is-active -q "$PROD_SERVICO" && ok "$PROD_SERVICO ativo" || info "$PROD_SERVICO não está ativo (normal só depois da virada da produção)"
  info "https://${DOMINIO}/login -> $(publico /login)"
  secao "Homologação, direto no site"
  systemctl is-active -q "$SERVICO" && ok "$SERVICO ativo" || aviso "$SERVICO NÃO está ativo"
  for p in "" /noticias /ingressos /login /admin/login; do esperar "${BASE}${p}" "$(codigo "http://127.0.0.1:${PORTA}${BASE}${p}")" 200; done
  esperar "${BASE}/quadras (pede login)" "$(codigo "http://127.0.0.1:${PORTA}${BASE}/quadras")" 307
  esperar "imagem reduzida" "$(codigo "http://127.0.0.1:${PORTA}${BASE}/_next/image?url=%2Fhomolog%2Fimages%2Fclube-historia-1942.jpg&w=640&q=75")" 200
  curl -s --noproxy '*' --max-time 20 "http://127.0.0.1:${PORTA}${BASE}" | contem 'Homologa' && ok "Faixa de homologação na tela" || aviso "Faixa de homologação não encontrada"
  c=$(curl -s --noproxy '*' -o /dev/null -D - --max-time 20 "http://127.0.0.1:${PORTA}${BASE}/api/auth/csrf" | tr -d '\r' | grep -i '^set-cookie:')
  [[ -n $c ]] && ! printf '%s\n' "$c" | contem -vi "\.homolog=.*path=${BASE}" && ok "Login do sócio separado do da produção" || aviso "Cookies de login sem a separação da homologação"
  secao "Homologação, pelo endereço público"
  esperar "${URL} sem senha" "$(publico "$BASE")" 401
  if grep -q "127.0.0.1:${PORTA};" "$SNIPPET_PROXY"; then ok "O nginx aponta para o site novo"; else info "O nginx ainda aponta para a homologação antiga"; fi
  journalctl -u "$SERVICO" -n 15 --no-pager -p warning 2>/dev/null | sed 's/^/    /'
  echo; info "Painel: ${URL}/admin. Usuário e senha inicial: sudo grep ADMIN_ ${ENV_FILE}"
}

cmd_voltar() {
  local a b; a="$COPIAS/$(basename "$SNIPPET")"; b="$COPIAS/$(basename "$SNIPPET_PROXY")"
  [[ -f $a && -f $b ]] || falha "Sem a cópia da homologação antiga em $COPIAS."
  confirmar "${URL} volta a abrir a homologação antiga. Prosseguir?" || falha "Cancelado."
  systemctl enable -q --now "$ANTIGO_SERVICO"
  for _ in $(seq 40); do escutando "$ANTIGO_PORTA" && break; sleep 1; done
  escutando "$ANTIGO_PORTA" || falha "$ANTIGO_SERVICO não subiu. O nginx não foi alterado."
  local dir; dir=$(mktemp -d); cp -p "$SNIPPET" "$SNIPPET_PROXY" "$dir/"
  cp -p "$a" "$SNIPPET"; cp -p "$b" "$SNIPPET_PROXY"
  if ! nginx -t; then cp -p "$dir/$(basename "$SNIPPET")" "$SNIPPET"; cp -p "$dir/$(basename "$SNIPPET_PROXY")" "$SNIPPET_PROXY"; falha "nginx -t falhou; alteração desfeita."; fi
  rm -rf "$dir"; systemctl reload nginx
  ok "Homologação antiga de volta. O site novo continua em 127.0.0.1:${PORTA}; para parar: sudo systemctl disable --now ${SERVICO}"
}

case ${1:-} in
  levantamento|preparar|publicar|virar|verificar|voltar)
    [[ $EUID -eq 0 ]] || falha "Rode com sudo: sudo bash $0 $*"
    acao=$1; shift; "cmd_$acao" "$@" ;;
  *) sed -n '2,10p' "$0"; exit 1 ;;
esac
