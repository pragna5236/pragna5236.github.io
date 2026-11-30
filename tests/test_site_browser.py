"""Loads every page in headless Chromium and fails on JavaScript errors. Skipped if Playwright is not installed."""
import functools
import http.server
import json
import re
import threading
from pathlib import Path

import pytest

sync_api = pytest.importorskip("playwright.sync_api")
ROOT = Path(__file__).resolve().parents[1]
IDS = [p["id"] for p in json.loads(re.search(r"const PROJECTS = (\[.*?\n\]);", (ROOT / "data.js").read_text(encoding="utf-8"), re.S).group(1))]


@pytest.fixture(scope="module")
def page():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_api.sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception as e:                      # browser binaries not installed
            pytest.skip(f"Chromium unavailable: {e}")
        pg = browser.new_page(viewport={"width": 1200, "height": 900})
        pg.errors = []
        pg.on("pageerror", lambda e: pg.errors.append(str(e)))
        pg.on("console", lambda m: pg.errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        pg.base = f"http://127.0.0.1:{srv.server_address[1]}/"
        yield pg
        browser.close()
    srv.shutdown()


def visit(pg, url):
    pg.errors.clear()
    pg.goto(pg.base + url)
    pg.wait_for_timeout(400)


@pytest.mark.parametrize("url", ["index.html", "notes.html", "references.html", "about.html", "404.html"])
def test_static_pages_load_without_errors(page, url):
    visit(page, url)
    assert page.errors == [] and page.locator("#hdr nav a").count() == 4


def test_every_project_page_renders(page):
    assert len(IDS) == 7
    for pid in IDS:
        visit(page, f"project.html?id={pid}")
        assert page.errors == [], (pid, page.errors)
        assert page.locator("h1").inner_text() and page.locator(".story").count() == 1 and page.locator(".pager").count() == 1


def test_interactive_chart_responds_to_controls(page):
    visit(page, "project.html?id=fair-walk-forward")
    page.wait_for_selector("#ichart-cv")
    snap = lambda: page.evaluate("document.getElementById('ichart-cv').toDataURL()")
    before = snap()
    page.locator('.leg input[data-k="Momentum"]').check()
    assert snap() != before
    mid = snap()
    page.select_option("#ichart-rng", "1")
    assert snap() != mid
    page.locator("#ichart-cv").hover(position={"x": 400, "y": 150})
    assert page.locator("#ichart-tip").is_visible() and page.errors == []


def test_black_scholes_calculator_matches_python(page):
    visit(page, "project.html?id=derivatives-pricing")
    tiles = page.locator("#ichart-out .tile b")
    assert tiles.nth(0).inner_text() == "10.451" and tiles.nth(1).inner_text() == "5.574"
    page.evaluate("const e=document.getElementById('ichart-sigma'); e.value=0.4; e.dispatchEvent(new Event('input'))")
    assert float(tiles.nth(0).inner_text()) > 16 and page.errors == []


def test_search_and_theme_toggle(page):
    visit(page, "index.html")
    page.fill("#q", "order book")
    assert page.locator("#list .card").count() == 1
    page.fill("#q", "zzzz")
    assert "No projects" in page.locator("#list").inner_text()
    before = page.evaluate("document.documentElement.dataset.theme")
    page.click("#theme")
    assert page.evaluate("document.documentElement.dataset.theme") != before and page.errors == []
