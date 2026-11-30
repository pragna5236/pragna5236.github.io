// Live quotes via Finnhub: a REST snapshot (previous close, day range), a WebSocket stream of real-time trades,
// and REST polling as the fallback. Pure helpers are exported at the bottom so they can be unit-tested in Node.
const _NY = typeof Intl !== 'undefined' ? new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }) : null;

function usMarketOpen(d = new Date()) {            // regular session, 09:30-16:00 New York time, Monday to Friday (holidays are not modelled)
  const p = Object.fromEntries(_NY.formatToParts(d).map(x => [x.type, x.value]));
  if (p.weekday === 'Sat' || p.weekday === 'Sun') return false;
  const mins = (+p.hour % 24) * 60 + +p.minute;
  return mins >= 570 && mins < 960;
}
const fmtPrice = x => (x == null || !isFinite(x)) ? '—' : x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function change(price, pc) { if (price == null || !(pc > 0)) return null; const d = price - pc; return { d, dp: d / pc * 100 }; }
function addSpark(s, p, nowMs) {                    // at most one sparkline point per second
  if (!s.spark.length || nowMs - s.last >= 1000) { s.spark.push(p); s.last = nowMs; if (s.spark.length > 90) s.spark.shift(); }
  else s.spark[s.spark.length - 1] = p;
}
function applyQuote(s, q, nowMs = Date.now()) {
  if (!q || !(q.c > 0)) { s.na = true; return s; }   // Finnhub returns zeros for symbols it has no data for
  s.na = false; s.price = q.c; if (q.pc > 0) s.pc = q.pc; s.o = q.o; s.h = q.h; s.l = q.l; s.t = q.t; addSpark(s, q.c, nowMs);
  return s;
}
function applyTrade(s, p, tsMs, nowMs = Date.now()) {
  s.na = false; s.price = p; s.h = s.h > 0 ? Math.max(s.h, p) : p; s.l = s.l > 0 ? Math.min(s.l, p) : p; s.t = tsMs / 1000; addSpark(s, p, nowMs);
  return s;
}
if (typeof module !== 'undefined') module.exports = { usMarketOpen, fmtPrice, change, applyQuote, applyTrade, addSpark };

function startLive(id, cfg) {
  const el = document.getElementById(id); if (!el) return { stop() {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = () => cfg.now ? cfg.now() : new Date();
  const S = cfg.symbols.map(([label, sym]) => ({ label, sym, price: null, pc: null, o: null, h: null, l: null, t: 0, spark: [], last: 0, na: false, shown: null }));
  const by = Object.fromEntries(S.map(s => [s.sym, s]));
  el.innerHTML = `<div class="lv-head"><span class="pill connecting" id="${id}-st" role="status">Connecting…</span><span class="note" id="${id}-up"></span></div>
    <div class="lv-grid">${S.map(s => `<div class="lv-tile" data-s="${esc(s.sym)}"><div class="lv-top"><span>${esc(s.label)}</span><span>${esc(s.sym)}</span></div>
      <div class="lv-price">—</div><div class="lv-chg">—</div><svg class="lv-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points=""/></svg>
      <div class="lv-range" title="Position within the day's range"><i></i></div><div class="lv-rl"><span class="lo">—</span><span class="hi">—</span></div></div>`).join('')}</div>
    <p class="note">Prices for US-listed stocks and ETFs from Finnhub (the index rows are ETFs that track each index, so they differ from the index level). For information only, not investment advice.</p>`;
  const E = {}; S.forEach(s => { const t = el.querySelector(`[data-s="${s.sym}"]`); E[s.sym] = { t, price: t.querySelector('.lv-price'), chg: t.querySelector('.lv-chg'), poly: t.querySelector('polyline'), mark: t.querySelector('.lv-range i'), lo: t.querySelector('.lo'), hi: t.querySelector('.hi') }; });
  const pill = ([cls, text]) => { const p = document.getElementById(id + '-st'); if (p) { p.className = 'pill ' + cls; p.textContent = text; } };

  let ws = null, wsOpen = false, backoff = 2000, stopped = false, err = null, lastTradeAt = 0, lastRefresh = 0, timer = null, loop = null;
  const dirty = new Set();

  function render(s) {
    const e = E[s.sym]; if (s.price == null) { e.price.textContent = s.na ? 'n/a' : '—'; return; }
    e.price.textContent = fmtPrice(s.price);
    const c = change(s.price, s.pc), dir = c ? Math.sign(c.d) : 0;
    e.chg.textContent = c ? `${c.d >= 0 ? '+' : ''}${fmtPrice(c.d)} (${c.dp >= 0 ? '+' : ''}${c.dp.toFixed(2)}%)` : '—';
    e.chg.className = 'lv-chg ' + (dir > 0 ? 'up' : dir < 0 ? 'down' : '');
    e.t.classList.toggle('up', dir > 0); e.t.classList.toggle('down', dir < 0);
    if (s.shown != null && s.price !== s.shown) { const k = s.price > s.shown ? 'flash-up' : 'flash-down'; e.t.classList.remove('flash-up', 'flash-down'); void e.t.offsetWidth; e.t.classList.add(k); }
    s.shown = s.price;
    if (s.h > s.l) { e.mark.style.left = Math.min(100, Math.max(0, (s.price - s.l) / (s.h - s.l) * 100)) + '%'; e.lo.textContent = fmtPrice(s.l); e.hi.textContent = fmtPrice(s.h); }
    if (s.spark.length >= 2) {
      const lo = Math.min(...s.spark), hi = Math.max(...s.spark), rng = hi - lo || 1;
      e.poly.setAttribute('points', s.spark.map((v, i) => `${(i / (s.spark.length - 1) * 100).toFixed(1)},${(26 - (v - lo) / rng * 24).toFixed(1)}`).join(' '));
    }
  }
  function status() {
    if (stopped) return;
    const open = usMarketOpen(now()), up = document.getElementById(id + '-up');
    if (err) pill(['error', err]);
    else if (!open) pill(['closed', 'US market closed · showing the last close']);
    else if (wsOpen && Date.now() - lastTradeAt < 90000) pill(['live', 'Live · streaming trades']);
    else if (wsOpen) pill(['poll', 'Connected · waiting for the next trade']);
    else pill(['poll', `Updating every ${Math.max(10, cfg.pollSeconds || 20)} s`]);
    const t = Math.max(0, ...S.map(s => s.t || 0));
    if (up) up.textContent = t ? `Last trade ${new Date(t * 1000).toLocaleString()}` : '';
  }
  function flush() { dirty.forEach(render); dirty.clear(); status(); }

  async function fetchQuote(sym) {
    const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(cfg.apiKey)}`);
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error('auth'), { code: 'auth' });
    if (r.status === 429) throw Object.assign(new Error('rate'), { code: 'rate' });
    if (!r.ok) throw Object.assign(new Error('http ' + r.status), { code: 'http' });
    return r.json();
  }
  function stop() { stopped = true; clearTimeout(timer); clearInterval(loop); if (ws) { try { ws.close(); } catch (e) {} } }
  async function refresh() {
    if (stopped) return; lastRefresh = Date.now();
    const res = await Promise.allSettled(S.map(s => fetchQuote(s.sym)));
    let ok = 0, fatal = null, soft = null;
    res.forEach((r, i) => { if (r.status === 'fulfilled') { applyQuote(S[i], r.value); dirty.add(S[i]); ok++; } else if (r.reason && r.reason.code === 'auth') fatal = r.reason; else soft = r.reason; });
    if (fatal) { stop(); err = 'API key rejected. Check LIVE.apiKey in data.js.'; S.forEach(s => dirty.add(s)); const p = document.getElementById(id + '-st'); if (p) { p.className = 'pill error'; p.textContent = err; } return; }
    err = (!ok && soft) ? (soft.code === 'rate' ? 'Rate limit reached; retrying shortly.' : (soft.code ? 'Finnhub returned an error; retrying.' : "Can't reach Finnhub (offline, blocked, or an ad blocker).")) : null;
    flush();
  }
  function schedule() {
    if (stopped) return;
    const secs = !usMarketOpen(now()) ? 300 : wsOpen ? 60 : Math.max(10, cfg.pollSeconds || 20);
    timer = setTimeout(async () => { if (!document.hidden) await refresh(); schedule(); }, secs * 1000);
  }
  function connect() {
    if (stopped || !('WebSocket' in window)) return;
    ws = new WebSocket('wss://ws.finnhub.io?token=' + encodeURIComponent(cfg.apiKey));
    ws.onopen = () => { wsOpen = true; backoff = 2000; S.forEach(s => ws.send(JSON.stringify({ type: 'subscribe', symbol: s.sym }))); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.type === 'trade' && Array.isArray(m.data)) { for (const t of m.data) { const s = by[t.s]; if (s) { applyTrade(s, t.p, t.t); dirty.add(s); } } lastTradeAt = Date.now(); }
    };
    ws.onclose = () => { wsOpen = false; if (!stopped) setTimeout(connect, backoff = Math.min(backoff * 2, 30000)); };
    ws.onerror = () => { try { ws.close(); } catch (x) {} };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !stopped && Date.now() - lastRefresh > 20000) refresh(); });
  loop = setInterval(flush, 500);
  refresh().then(() => { schedule(); connect(); });
  return { stop };
}
