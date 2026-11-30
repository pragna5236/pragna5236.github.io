"""Drives the real home page against a mocked Finnhub (REST) and a fake WebSocket. Skipped without Playwright."""
import functools
import http.server
import json
import threading
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import pytest

sync_api = pytest.importorskip("playwright.sync_api")
ROOT = Path(__file__).resolve().parents[1]
DATA = (ROOT / "data.js").read_text(encoding="utf-8")
CORS = {"access-control-allow-origin": "*"}
QUOTES = {"SPY": dict(c=600.0, d=5.0, dp=0.84, h=601.0, l=594.0, o=596.0, pc=595.0, t=1764514800),
          "QQQ": dict(c=0, d=None, dp=None, h=0, l=0, o=0, pc=0, t=0)}                     # QQQ: "no data" answer
FAKE_WS = """
window.__sent = []; window.__ws = undefined;
class FakeWS { constructor(url) { window.__ws = this; this.url = url; setTimeout(() => this.onopen && this.onopen({}), 30); }
  send(m) { window.__sent.push(m); } close() { this.onclose && this.onclose({}); } }
window.WebSocket = FakeWS;
window.__emit = o => window.__ws.onmessage({ data: JSON.stringify(o) });
"""
WEEKDAY_OPEN, SATURDAY = "2026-11-30T15:00:00Z", "2026-11-28T15:00:00Z"


@pytest.fixture(scope="module")
def env():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_api.sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception as e:
            pytest.skip(f"Chromium unavailable: {e}")
        yield browser, f"http://127.0.0.1:{srv.server_address[1]}/"
        browser.close()
    srv.shutdown()


def open_home(env, now=WEEKDAY_OPEN, key="TESTKEY", status=200):
    browser, base = env
    ctx = browser.new_context(); pg = ctx.new_page(); pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    ctx.add_init_script(FAKE_WS)
    ctx.route("**://s3.tradingview.com/**", lambda r: r.abort())
    if key:
        ctx.route("**/data.js", lambda r: r.fulfill(body=DATA.replace('apiKey: ""', f'apiKey: "{key}", now: () => new Date("{now}")'), content_type="text/javascript"))
    def quote(route):
        sym = parse_qs(urlparse(route.request.url).query)["symbol"][0]
        if status != 200:
            return route.fulfill(status=status, body='{"error":"x"}', headers=CORS, content_type="application/json")
        route.fulfill(body=json.dumps(QUOTES.get(sym, QUOTES["SPY"])), headers=CORS, content_type="application/json")
    ctx.route("https://finnhub.io/api/v1/quote*", quote)
    pg.goto(base + "index.html")
    return ctx, pg


def text(pg, sel):
    return pg.locator(sel).first.inner_text()


def test_snapshot_then_streaming_trades_update_the_tiles(env):
    ctx, pg = open_home(env)
    pg.wait_for_function("document.querySelector('[data-s=SPY] .lv-price').textContent === '600.00'")
    assert text(pg, "[data-s=SPY] .lv-chg") == "+5.00 (+0.84%)"
    assert text(pg, "[data-s=QQQ] .lv-price") == "n/a"                       # zeros from Finnhub are shown as n/a, not 0.00
    pg.wait_for_function("window.__sent.length === 8")                        # one subscription per symbol
    assert "token=TESTKEY" in pg.evaluate("window.__ws.url") and json.loads(pg.evaluate("window.__sent[0]")) == {"type": "subscribe", "symbol": "SPY"}
    pg.evaluate("window.__emit({type:'trade', data:[{s:'SPY', p:601.5, t:Date.now(), v:10}]})")
    pg.wait_for_function("document.querySelector('[data-s=SPY] .lv-price').textContent === '601.50'")
    assert text(pg, "[data-s=SPY] .lv-chg") == "+6.50 (+1.09%)" and "up" in pg.get_attribute("[data-s=SPY] .lv-chg", "class")
    pg.wait_for_function("document.getElementById('live-st').textContent.startsWith('Live')")
    time.sleep(1.1)                                                           # sparkline takes at most one point per second
    pg.evaluate("window.__emit({type:'trade', data:[{s:'SPY', p:590, t:Date.now(), v:10}]})")
    pg.wait_for_function("document.querySelector('[data-s=SPY] .lv-price').textContent === '590.00'")
    assert "down" in pg.get_attribute("[data-s=SPY] .lv-chg", "class") and text(pg, "[data-s=SPY] .lo") == "590.00"
    assert len(pg.get_attribute("[data-s=SPY] polyline", "points").split(" ")) >= 2
    assert pg.is_hidden("#ticker") and pg.is_visible("#live-sec") and pg.errors == []
    ctx.close()


def test_closed_market_says_so_and_still_shows_last_close(env):
    ctx, pg = open_home(env, now=SATURDAY)
    pg.wait_for_function("document.querySelector('[data-s=SPY] .lv-price').textContent === '600.00'")
    assert "closed" in text(pg, "#live-st") and pg.errors == []
    ctx.close()


@pytest.mark.parametrize("status,expected", [(401, "API key"), (429, "Rate limit")])
def test_errors_are_reported_not_silent(env, status, expected):
    ctx, pg = open_home(env, status=status)
    pg.wait_for_function(f"document.getElementById('live-st').textContent.includes('{expected}')")
    assert text(pg, "[data-s=SPY] .lv-price") == "—"
    if status == 401:
        time.sleep(0.4)
        assert pg.evaluate("window.__ws === undefined")                       # a rejected key stops everything, no websocket opened
    assert pg.errors == []
    ctx.close()


def test_without_a_key_the_tradingview_fallback_and_diagnostics_show(env):
    ctx, pg = open_home(env, key=None)
    assert pg.is_hidden("#live-sec") and pg.is_visible("#live-setup") and pg.is_visible("#ticker")
    pg.wait_for_selector("#mk-warn", state="visible", timeout=9000)           # widgets blocked, so the page explains why
    assert "did not load" in text(pg, "#mk-warn") and pg.errors == []
    ctx.close()
