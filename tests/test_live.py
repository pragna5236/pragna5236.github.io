"""Unit tests for the pure helpers in live.js (market hours, price maths, quote and trade handling), run in Node."""
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")

SCRIPT = r"""
const L = require('./live.js'), assert = require('assert');
const open = iso => L.usMarketOpen(new Date(iso));
// winter (EST, UTC-5): Monday 2026-11-30
assert.strictEqual(open('2026-11-30T14:29:00Z'), false);   // 09:29 ET
assert.strictEqual(open('2026-11-30T14:30:00Z'), true);    // 09:30 ET
assert.strictEqual(open('2026-11-30T20:59:00Z'), true);    // 15:59 ET
assert.strictEqual(open('2026-11-30T21:00:00Z'), false);   // 16:00 ET
// summer (EDT, UTC-4): Monday 2026-07-06
assert.strictEqual(open('2026-07-06T13:29:00Z'), false);
assert.strictEqual(open('2026-07-06T13:30:00Z'), true);
assert.strictEqual(open('2026-07-06T19:59:00Z'), true);
assert.strictEqual(open('2026-07-06T20:00:00Z'), false);
// weekends and midnight
assert.strictEqual(open('2026-11-28T15:00:00Z'), false);   // Saturday
assert.strictEqual(open('2026-11-29T15:00:00Z'), false);   // Sunday
assert.strictEqual(open('2026-12-01T05:00:00Z'), false);   // 00:00 ET Tuesday (hour can be reported as 24)

assert.deepStrictEqual(L.change(101, 100), { d: 1, dp: 1 });
assert.strictEqual(L.change(101, 0), null); assert.strictEqual(L.change(null, 100), null);
assert.strictEqual(L.fmtPrice(1234.5), '1,234.50'); assert.strictEqual(L.fmtPrice(null), '—'); assert.strictEqual(L.fmtPrice(NaN), '—');

const fresh = () => ({ price: null, pc: null, o: null, h: null, l: null, t: 0, spark: [], last: 0, na: false });
let s = L.applyQuote(fresh(), { c: 600, pc: 595, o: 596, h: 601, l: 594, t: 1700000000 }, 1000);
assert.strictEqual(s.price, 600); assert.strictEqual(s.pc, 595); assert.deepStrictEqual(s.spark, [600]);
L.applyTrade(s, 602, 1700000100000, 1500);                     // within 1 s: replaces the last sparkline point
assert.deepStrictEqual(s.spark, [602]); assert.strictEqual(s.h, 602); assert.strictEqual(s.l, 594);
L.applyTrade(s, 590, 1700000200000, 3000);                     // later: appends, extends the low
assert.deepStrictEqual(s.spark, [602, 590]); assert.strictEqual(s.l, 590); assert.strictEqual(s.t, 1700000200);
let z = L.applyQuote(fresh(), { c: 0, pc: 0, h: 0, l: 0, o: 0, t: 0 });   // Finnhub's answer for an unknown symbol
assert.strictEqual(z.na, true); assert.strictEqual(z.price, null);
let big = fresh(); for (let i = 0; i < 200; i++) L.applyTrade(big, 100 + i, i, i * 2000); assert.strictEqual(big.spark.length, 90);
let first = fresh(); L.applyTrade(first, 50, 1, 10); assert.strictEqual(first.h, 50); assert.strictEqual(first.l, 50);
console.log('ok');
"""


def test_live_helpers():
    r = subprocess.run(["node", "-e", SCRIPT], cwd=ROOT, capture_output=True, text=True)
    assert r.returncode == 0 and r.stdout.strip() == "ok", r.stderr
