#!/usr/bin/env bash
# Sobe o servidor em uma porta de teste e confere as respostas.
set -euo pipefail
cd "$(dirname "$0")/.."
export PORTA=18431; U=http://127.0.0.1:$PORTA
python3 servidor/servidor.py 2>/dev/null & P=$!; trap 'kill $P' EXIT
for _ in $(seq 1 30); do curl -fs $U/api/saude >/dev/null && break; sleep .2; done
curl -fsS $U/api/saude | grep -q '"app": "portifolio"'
curl -fsS $U/ | grep -q '<title>Projetos de apps M3D</title>'
curl -fsSI $U/ | grep -qi '^content-security-policy'
for c in /nada /../servidor/servidor.py /%2e%2e/servidor/servidor.py; do [ "$(curl -s --path-as-is -o /dev/null -w '%{http_code}' $U$c)" = 404 ]; done
echo "Testes ok"
