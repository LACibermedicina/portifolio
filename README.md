# Portifólio M3D

Viagem de trem em voxel pelos apps do ecossistema M3D, na ordem em que nasceram. Endereço: https://portifolio.m3d.pro

| Pasta | Conteúdo |
|---|---|
| `publico/dados.js` | Os apps: nome, área, data, descrição, endereço e ícone de 22×22 |
| `publico/app.js`, `estilo.css` | O mundo 3D, a linha do tempo e o quadro explicativo, sem etapa de build |
| `publico/three.module.min.js` | three.js 0.170 (licença MIT) |
| `servidor/servidor.py` | Servidor de arquivos em Python, sem dependências, só em `127.0.0.1` |
| `deploy/` | Instalação na VPS: porta livre, serviço, proxy reverso e HTTPS |

## Caminho das visitas

`portifolio.m3d.pro` → nginx (ou Caddy) da VPS → `127.0.0.1:PORTA`

A porta é a primeira livre a partir da 3100. Ela é escolhida na primeira instalação e fica em `/etc/portifolio.env`. O instalador não altera outros sites e, se o nginx recusar a configuração, volta à anterior.

## Publicar

Cada push na `main` testa e publica, se o segredo `VPS_SSH_KEY` existir em **Settings > Secrets and variables > Actions**. Use a mesma chave do repositório `appet`. Sem o segredo, só os testes rodam.

Direto na VPS, como root:

```bash
git clone https://github.com/LACibermedicina/portifolio /opt/portifolio
bash /opt/portifolio/deploy/instalar.sh --dominio portifolio.m3d.pro
```

O instalador emite o certificado com o certbot e aceita os termos da Let's Encrypt em seu nome.

## Conferir

```bash
systemctl status portifolio
journalctl -u portifolio -n 50
cat /etc/portifolio.env
```

## Testar no computador

```bash
PORTA=8080 python3 servidor/servidor.py   # http://127.0.0.1:8080
bash testes/testar.sh
```
