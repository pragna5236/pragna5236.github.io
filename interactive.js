// Interactive pieces for project pages: a strategy-return explorer (canvas, no libraries) and a Black-Scholes calculator.

// ---- Black-Scholes helpers (also exported for Node tests) ----
function ncdf(x) {                      // Abramowitz-Stegun 26.2.17, absolute error < 7.5e-8
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - p : p;
}
function bs(S, K, T, r, sigma, q = 0) {
  const sd = sigma * Math.sqrt(T), d1 = (Math.log(S / K) + (r - q + sigma * sigma / 2) * T) / sd, d2 = d1 - sd;
  const eq = Math.exp(-q * T), er = Math.exp(-r * T), pdf = 0.3989422804014327 * Math.exp(-d1 * d1 / 2);
  return {
    call: S * eq * ncdf(d1) - K * er * ncdf(d2), put: K * er * ncdf(-d2) - S * eq * ncdf(-d1),
    deltaCall: eq * ncdf(d1), deltaPut: eq * (ncdf(d1) - 1), gamma: eq * pdf / (S * sd), vega: S * eq * pdf * Math.sqrt(T),
    thetaCall: -S * eq * pdf * sigma / (2 * Math.sqrt(T)) - r * K * er * ncdf(d2) + q * S * eq * ncdf(d1),
    rhoCall: K * T * er * ncdf(d2)
  };
}
if (typeof module !== 'undefined') module.exports = { ncdf, bs };

function drawBSCalculator(id) {
  const el = document.getElementById(id); if (!el) return;
  const f = [['S', 'Spot', 100, 20, 200, 1], ['K', 'Strike', 100, 20, 200, 1], ['T', 'Maturity (years)', 1, 0.05, 3, 0.05], ['r', 'Rate', 0.05, 0, 0.12, 0.005], ['sigma', 'Volatility', 0.2, 0.05, 0.8, 0.01]];
  el.innerHTML = '<div class="calc">' + f.map(x => `<label>${x[1]} <output id="${id}-${x[0]}o"></output><input type="range" id="${id}-${x[0]}" min="${x[3]}" max="${x[4]}" step="${x[5]}" value="${x[2]}"></label>`).join('') +
    `</div><div class="tiles" id="${id}-out"></div><p class="note">Same closed form as pricing.py (no dividends). Normal CDF accurate to about 1e-7.</p>`;
  const get = k => parseFloat(document.getElementById(`${id}-${k}`).value);
  const upd = () => {
    const v = {}; f.forEach(x => { v[x[0]] = get(x[0]); document.getElementById(`${id}-${x[0]}o`).textContent = x[0] === 'r' || x[0] === 'sigma' ? (v[x[0]] * 100).toFixed(1) + '%' : v[x[0]].toFixed(2); });
    const g = bs(v.S, v.K, v.T, v.r, v.sigma);
    document.getElementById(id + '-out').innerHTML = [['Call', g.call], ['Put', g.put], ['Call delta', g.deltaCall], ['Gamma', g.gamma], ['Vega (per 1.00 vol)', g.vega], ['Call theta (per year)', g.thetaCall]]
      .map(a => `<div class="tile"><b>${a[1].toFixed(a[0] === 'Gamma' ? 4 : 3)}</b><span>${a[0]}</span></div>`).join('');
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd)); upd();
}

// ---- Strategy explorer ----
async function drawInteractive(id, cfg) {
  const el = document.getElementById(id); if (!el) return;
  let text;
  try { const r = await fetch(cfg.csv); if (!r.ok) throw new Error(r.status); text = await r.text(); }
  catch (e) { el.innerHTML = '<p class="note">The interactive chart loads data files, so serve the site over http (python3 serve.py) or view it on GitHub Pages.</p>'; return; }
  const lines = text.trim().split(/\r?\n/), head = lines[0].split(','), names = head.slice(1), dates = [], cols = {};
  names.forEach(n => cols[n] = []);
  for (const ln of lines.slice(1)) { const p = ln.split(','); dates.push(Date.parse(p[0])); names.forEach((n, i) => cols[n].push(parseFloat(p[i + 1]))); }
  const PAL = ['#1c5fd4', '#d9480f', '#2b8a3e', '#9c36b5', '#e8a200', '#0b7285', '#c2255c', '#495057', '#5f3dc4', '#868e96'];
  const meta = cfg.series.map((s, i) => Object.assign({ color: PAL[i % PAL.length] }, s));
  const st = { on: new Set(meta.filter(s => s.on).map(s => s.key)), log: false, years: 0, hover: -1 };
  el.innerHTML = `<div class="ctl"><label>Range <select id="${id}-rng"><option value="0">Full test period</option><option value="2">Last 2 years</option><option value="1">Last 1 year</option></select></label>
    <label><input type="checkbox" id="${id}-log"> Log scale</label></div><div class="leg" id="${id}-leg"></div><div class="cwrap"><canvas id="${id}-cv" role="img" aria-label="${cfg.title}"></canvas><div class="tip" id="${id}-tip" hidden></div></div>
    <p class="note">${cfg.note || ''} Growth of 1, rebased at the start of the selected range. Hover to read values.</p>`;
  const cv = document.getElementById(id + '-cv'), tip = document.getElementById(id + '-tip'), ctx = cv.getContext('2d');
  document.getElementById(id + '-leg').innerHTML = meta.map(s => `<label><input type="checkbox" data-k="${s.key}" ${st.on.has(s.key) ? 'checked' : ''}><i style="background:${s.color}"></i>${s.label}</label>`).join('');
  const start = () => { if (!st.years) return 0; const cut = dates[dates.length - 1] - st.years * 365.25 * 864e5; const i = dates.findIndex(d => d >= cut); return i < 0 ? 0 : i; };
  const nice = (lo, hi, n) => { const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = [1, 2, 5, 10].find(x => x * p >= raw); const step = m * p, out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(v); return out; };
  function draw() {
    const css = getComputedStyle(document.documentElement), fg = css.getPropertyValue('--muted').trim(), grid = css.getPropertyValue('--line').trim();
    const W = cv.parentElement.clientWidth, H = 360, dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const s0 = start(), m = { l: 48, r: 14, t: 12, b: 26 }, vis = meta.filter(s => st.on.has(s.key));
    const series = vis.map(s => { let v = 1; return { s, y: cols[s.key].slice(s0).map(r => (v *= 1 + r)) }; });
    if (!series.length) { ctx.fillStyle = fg; ctx.fillText('Select at least one series', m.l, 40); return; }
    const all = series.flatMap(x => x.y), T = st.log ? Math.log : (x => x), lo = T(Math.min(...all) * 0.99), hi = T(Math.max(...all) * 1.01);
    const x0 = dates[s0], x1 = dates[dates.length - 1], X = d => m.l + (d - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - (T(v) - lo) / (hi - lo) * (H - m.t - m.b);
    ctx.font = '12px system-ui,sans-serif'; ctx.strokeStyle = grid; ctx.fillStyle = fg; ctx.lineWidth = 1;
    const ticks = st.log ? nice(Math.exp(lo), Math.exp(hi), 5).filter(v => v > 0) : nice(lo, hi, 5);
    ticks.forEach(v => { const y = Y(v); if (y < m.t - 1 || y > H - m.b + 1) return; ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(W - m.r, y); ctx.stroke(); ctx.fillText(v.toFixed(2), 6, y + 4); });
    const y0 = new Date(x0).getUTCFullYear(), y1 = new Date(x1).getUTCFullYear(), every = (x1 - x0) > 3 * 365 * 864e5 ? 1 : 0;
    for (let y = y0 + 1; y <= y1; y++) { const d = Date.UTC(y, 0, 1); if (d < x0 || d > x1) continue; if (every || true) { ctx.beginPath(); ctx.moveTo(X(d), m.t); ctx.lineTo(X(d), H - m.b); ctx.stroke(); ctx.fillText(String(y), X(d) - 14, H - 8); } }
    const base = Y(1); if (base > m.t && base < H - m.b) { ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(m.l, base); ctx.lineTo(W - m.r, base); ctx.stroke(); ctx.setLineDash([]); }
    series.forEach(({ s, y }) => { ctx.strokeStyle = s.color; ctx.lineWidth = s.key === cfg.series[0].key || /ensemble/i.test(s.key) ? 2.4 : 1.6; ctx.beginPath(); y.forEach((v, i) => { const px = X(dates[s0 + i]), py = Y(v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); });
    if (st.hover >= s0) { const hx = X(dates[st.hover]), k = st.hover - s0; ctx.strokeStyle = fg; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, m.t); ctx.lineTo(hx, H - m.b); ctx.stroke();
      tip.hidden = false; tip.innerHTML = `<b>${new Date(dates[st.hover]).toISOString().slice(0, 10)}</b>` + series.map(({ s, y }) => `<div><i style="background:${s.color}"></i>${s.label}: ${y[k].toFixed(3)}</div>`).join('');
      tip.style.left = Math.min(hx + 12, W - 190) + 'px'; tip.style.top = '14px'; } else tip.hidden = true;
  }
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), s0 = start(), W = r.width, x = e.clientX - r.left, t = dates[s0] + (x - 48) / (W - 62) * (dates[dates.length - 1] - dates[s0]);
    let lo = s0, hi = dates.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; dates[mid] < t ? lo = mid : hi = mid; } st.hover = Math.abs(dates[lo] - t) < Math.abs(dates[hi] - t) ? lo : hi; draw(); });
  cv.addEventListener('pointerleave', () => { st.hover = -1; draw(); });
  el.querySelectorAll('.leg input').forEach(i => i.addEventListener('change', () => { i.checked ? st.on.add(i.dataset.k) : st.on.delete(i.dataset.k); draw(); }));
  document.getElementById(id + '-rng').addEventListener('change', e => { st.years = +e.target.value; st.hover = -1; draw(); });
  document.getElementById(id + '-log').addEventListener('change', e => { st.log = e.target.checked; draw(); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', draw); draw();
}
