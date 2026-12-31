#!/usr/bin/env python3
"""Portifólio M3D: entrega os arquivos de publico/. Só biblioteca padrão. Escuta só em 127.0.0.1, atrás do proxy reverso."""
import json, os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PASTA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "publico")
CSP = ("default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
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

    def do_GET(self):
        if self.path.split("?")[0] == "/api/saude":
            corpo = json.dumps({"app": "portifolio", "ok": True}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)
        else:
            super().do_GET()

    def list_directory(self, path):
        self.send_error(404)


if __name__ == "__main__":
    porta = int(os.environ["PORTA"])
    if porta <= 1000:
        raise SystemExit("PORTA precisa ser maior que 1000")
    ThreadingHTTPServer(("127.0.0.1", porta), partial(Site, directory=PASTA)).serve_forever()
