import importlib.util
import threading
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load():
    spec = importlib.util.spec_from_file_location("serve", ROOT / "serve.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def get(url):
    try:
        with urllib.request.urlopen(url) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def test_serves_the_site_and_a_friendly_404(monkeypatch, tmp_path, capsys):
    monkeypatch.chdir(tmp_path)                                   # must work from any folder
    srv = load().make_server(8000)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    assert get(base + "/")[0] == 200 and get(base + "/index.html")[0] == 200
    assert get(base + "/style.css")[0] == 200 and get(base + "/project.html?id=fair-walk-forward")[0] == 200
    code, body = get(base + "/no/such/page.html")
    assert code == 404 and "Page not found" in body and '<base href="/">' in body
    assert "404 Not found: /no/such/page.html" in capsys.readouterr().err
    srv.shutdown()


def test_port_fallback_when_busy():
    mod = load()
    a = mod.make_server(8000)
    b = mod.make_server(a.server_address[1])
    assert b.server_address[1] != a.server_address[1]
    a.server_close(); b.server_close()
