# Portifólio M3D

Página ilustrada com os apps do ecossistema M3D, em seis áreas. Endereço: https://portifolio.m3d.pro

| Pasta | Conteúdo |
|---|---|
| `publico/index.html` | A página inteira, sem etapa de build |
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
