#!/usr/bin/env python3
"""Serve this site locally and open it:  python3 serve.py [port] [--no-browser]

Always serves the folder this file is in, so it works no matter where you run it from. If a page is missing, the
browser shows the site's 404 page and this terminal prints the exact path that was requested.
"""
import http.server
import sys
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        sys.stderr.write(f"\n  404 Not found: {self.path}\n  Serving files from: {ROOT}\n"
                         f"  Open the home page at http://localhost:{self.server.server_address[1]}/ and use the links on it.\n\n")
        page = (ROOT / "404.html").read_bytes().replace(b"<head>", b'<head><base href="/">', 1)   # so CSS and JS load from any path
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(page)


def make_server(port=8000, tries=20):
    """Bind the first free port from `port` upwards."""
    for p in range(port, port + tries):
        try:
            return http.server.ThreadingHTTPServer(("127.0.0.1", p), Handler)
        except OSError:
            continue
    raise SystemExit(f"No free port between {port} and {port + tries - 1}.")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    srv = make_server(int(args[0]) if args else 8000)
    url = f"http://localhost:{srv.server_address[1]}/"
    print(f"Serving {ROOT}\nOpen {url}   (Ctrl+C to stop)")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.6, webbrowser.open, [url]).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
