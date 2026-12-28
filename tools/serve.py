#!/usr/bin/env python3
"""Serve the site locally the way GitHub Pages does.

    python3 tools/serve.py [port]        # default 8000

Links on the site have no .html (/investors, not /investors.html). GitHub Pages finds the file
behind them and Python's own http.server does not, so this adds that and the 404 page.
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        found = Path(super().translate_path(path))
        page = found.with_name(found.name + '.html')
        return str(page if not found.exists() and page.is_file() else found)

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = (ROOT / '404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'http://localhost:{port}')
    ThreadingHTTPServer(('', port), Handler).serve_forever()
