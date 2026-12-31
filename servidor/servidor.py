#!/usr/bin/env python3
"""Portifólio M3D: entrega os arquivos de publico/. Só biblioteca padrão. Escuta só em 127.0.0.1, atrás do proxy reverso."""
import gzip, json, os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PASTA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "publico")
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
       "img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")


class Site(SimpleHTTPRequestHandler):
    server_version, sys_version = "portifolio", ""
    timeout = 30

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def compacto(self, arquivo):
        """JS e CSS vão compactados na primeira visita; nas seguintes o navegador recebe 304 pelo caminho normal."""
        with open(arquivo, "rb") as f:
            corpo = gzip.compress(f.read(), 6)
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(arquivo))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(corpo)))
        self.send_header("Last-Modified", self.date_time_string(os.path.getmtime(arquivo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        arquivo = self.translate_path(self.path)
        if self.path.split("?")[0] == "/api/saude":
            corpo = json.dumps({"app": "portifolio", "ok": True}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)
        elif (arquivo.endswith((".js", ".css")) and os.path.isfile(arquivo) and "If-Modified-Since" not in self.headers
              and "gzip" in self.headers.get("Accept-Encoding", "")):
            self.compacto(arquivo)
        else:
            super().do_GET()

    def list_directory(self, path):
        self.send_error(404)


if __name__ == "__main__":
    porta = int(os.environ["PORTA"])
    if porta <= 1000:
        raise SystemExit("PORTA precisa ser maior que 1000")
    ThreadingHTTPServer(("127.0.0.1", porta), partial(Site, directory=PASTA)).serve_forever()
