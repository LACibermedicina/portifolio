#!/usr/bin/env bash
# Instala ou atualiza o Portifólio na VPS, atrás do proxy reverso que já existe nela, com HTTPS.
# Uso (root), na pasta do app:  bash deploy/instalar.sh --dominio portifolio.m3d.pro [--email voce@exemplo.com]
# Pode rodar quantas vezes quiser. Só mexe no serviço, na configuração e no certificado do Portifólio.
set -euo pipefail
if [ "$(id -u)" -ne 0 ]; then exec sudo -n bash "$0" "$@"; fi
cd "$(dirname "$0")/.."
DIR="$(pwd)"; APP=portifolio; DOMINIO=""; EMAIL=""
while [ $# -gt 0 ]; do case "$1" in
  --dominio) DOMINIO="${2:-}"; shift 2 ;; --email) EMAIL="${2:-}"; shift 2 ;;
  *) echo "Opção desconhecida: $1" >&2; exit 2 ;; esac; done
[[ "$DOMINIO" =~ ^[a-z0-9.-]+$ ]] || { echo "Informe --dominio" >&2; exit 2; }
ok(){ echo "✔ $*"; }; av(){ echo "! $*"; }; erro(){ echo "✘ $*" >&2; }
export DEBIAN_FRONTEND=noninteractive
instalar(){ apt-get update -qq >/dev/null; apt-get install -y -qq "$@" >/dev/null; }
[ -x /usr/bin/python3 ] || instalar python3

# ---------- porta livre acima de 1000 (escolhida uma vez e mantida) ----------
E=/etc/portifolio.env
usada(){ ss -ltnH | awk '{print $4}' | grep -qE "[:.]$1\$" || grep -rqsE "(127\.0\.0\.1|localhost):$1\b" /etc/nginx /etc/caddy || grep -rqsE "^[A-Z_]*PORTA?=[\"']?$1\b" /etc/*.env /opt/*/.env /opt/*/server/.env; }
PORTA="$( { grep -E '^PORTA=[0-9]+$' "$E" 2>/dev/null || true; } | tail -1 | cut -d= -f2)"
if [ -z "$PORTA" ]; then PORTA=3100; while usada "$PORTA"; do PORTA=$((PORTA+1)); done; echo "PORTA=$PORTA" > "$E"; fi
ok "Porta interna $PORTA, só em 127.0.0.1"

# ---------- serviço ----------
sed "s#__DIR__#$DIR#g" "$DIR/deploy/portifolio.service" > /etc/systemd/system/$APP.service
systemctl daemon-reload; systemctl enable "$APP" >/dev/null 2>&1; systemctl restart "$APP"
for _ in $(seq 1 20); do curl -fsS --max-time 3 "http://127.0.0.1:$PORTA/api/saude" >/dev/null 2>&1 && break; sleep 1; done
curl -fsS --max-time 5 "http://127.0.0.1:$PORTA/api/saude" | grep -q '"app": "portifolio"' || { erro "O serviço não respondeu"; journalctl -u "$APP" -n 30 --no-pager; exit 1; }
ok "Serviço $APP ativo"

# ---------- proxy reverso e HTTPS ----------
IP="$(curl -fsS4 --max-time 6 https://api.ipify.org || true)"; DNS="$( { getent ahostsv4 "$DOMINIO" || true; } | awk 'NR==1{print $1}')"
if systemctl is-active --quiet nginx; then
  if [ -d /etc/nginx/sites-available ]; then CONF="/etc/nginx/sites-available/$DOMINIO.conf"; LINK="/etc/nginx/sites-enabled/$DOMINIO.conf"; else CONF="/etc/nginx/conf.d/$DOMINIO.conf"; LINK=""; fi
  OUTRO="$(grep -rlsE "server_name[^;]*\b${DOMINIO//./\\.}\b" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null | grep -vxF -e "$CONF" -e "$LINK" || true)"
  [ -z "$OUTRO" ] || { erro "$DOMINIO já está configurado em: $OUTRO. Remova de lá antes de publicar."; exit 1; }
  CERT="/etc/letsencrypt/live/$DOMINIO"; mkdir -p /var/www/html
  escrever(){
    local v6="" v6s="" v6a=""; [ -s /proc/net/if_inet6 ] && { v6="listen [::]:80;"; v6s="listen [::]:443 ssl;"; v6a="listen [::]:443 ssl http2;"; }
    local h2="listen 443 ssl; $v6s http2 on;"; [ "${1:-}" = antigo ] && h2="listen 443 ssl http2; $v6a"
    local px="    client_max_body_size 16k;
    location / {
        proxy_pass http://127.0.0.1:$PORTA;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 30s;
    }"
    { echo "# Portifólio: gerado por deploy/instalar.sh (regravado a cada atualização)"
      echo "server { listen 80; $v6 server_name $DOMINIO;"
      echo "    location /.well-known/acme-challenge/ { root /var/www/html; }"
      if [ -f "$CERT/fullchain.pem" ]; then
        echo "    location / { return 301 https://\$host\$request_uri; }"; echo "}"
        echo "server { $h2 server_name $DOMINIO;"
        echo "    ssl_certificate $CERT/fullchain.pem; ssl_certificate_key $CERT/privkey.pem;"
        [ -f /etc/letsencrypt/options-ssl-nginx.conf ] && echo "    include /etc/letsencrypt/options-ssl-nginx.conf;"
      fi
      echo "$px"; echo "}"; } > "$CONF"
    [ -z "$LINK" ] || ln -sf "$CONF" "$LINK"
  }
  aplicar(){
    [ -f "$CONF" ] && cp -p "$CONF" "/tmp/$APP-nginx.anterior" || rm -f "/tmp/$APP-nginx.anterior"
    escrever; nginx -t >/dev/null 2>&1 || escrever antigo
    # se a configuração não passar, volta a anterior: os outros sites não podem cair por causa deste
    if ! nginx -t; then if [ -f "/tmp/$APP-nginx.anterior" ]; then cp -p "/tmp/$APP-nginx.anterior" "$CONF"; else rm -f "$CONF" ${LINK:+"$LINK"}; fi; erro "nginx recusou a configuração; nada foi alterado."; exit 1; fi
    systemctl reload nginx
  }
  aplicar; ok "nginx: $DOMINIO -> 127.0.0.1:$PORTA"
  if [ ! -f "$CERT/fullchain.pem" ]; then
    if [ -n "$DNS" ] && [ "$DNS" = "$IP" ]; then
      command -v certbot >/dev/null || instalar certbot
      M=(--register-unsafely-without-email); [ -n "$EMAIL" ] && M=(-m "$EMAIL")
      if certbot certonly --webroot -w /var/www/html -d "$DOMINIO" --non-interactive --agree-tos --deploy-hook "systemctl reload nginx" "${M[@]}"; then aplicar; ok "HTTPS ativo, com renovação automática"
      else av "O certificado não saiu agora. Rode o workflow de novo em alguns minutos."; fi
    else av "DNS de $DOMINIO aponta para ${DNS:-nada}, e esta VPS é ${IP:-desconhecida}: sem HTTPS por enquanto."; fi
  else ok "Certificado HTTPS já existe"; fi
elif systemctl is-active --quiet caddy; then
  F=/etc/caddy/Caddyfile; cp -p "$F" "$F.antes-portifolio"; sed -i '/# portifolio-inicio/,/# portifolio-fim/d' "$F"
  printf '# portifolio-inicio\n%s {\n    reverse_proxy 127.0.0.1:%s\n}\n# portifolio-fim\n' "$DOMINIO" "$PORTA" >> "$F"
  caddy validate --config "$F" --adapter caddyfile >/dev/null 2>&1 || { cp -p "$F.antes-portifolio" "$F"; erro "Caddy recusou a configuração; nada foi alterado."; exit 1; }
  systemctl reload caddy; ok "Caddy: $DOMINIO -> 127.0.0.1:$PORTA"
else erro "Não encontrei nginx nem Caddy ativos nesta VPS. Aponte o proxy de $DOMINIO para http://127.0.0.1:$PORTA."; exit 1; fi

# ---------- conferência ----------
if curl -fsS --max-time 15 "https://$DOMINIO/api/saude"; then echo; ok "https://$DOMINIO no ar"; else av "https://$DOMINIO ainda não abre de fora (DNS ou HTTPS)."; fi
