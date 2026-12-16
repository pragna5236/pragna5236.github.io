const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PAGE = document.body.dataset.page;
const hue = c => (Math.max(CATEGORIES.indexOf(c), 0) * 47 + 170) % 360;
const ordered = () => [...PROJECTS].sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category));

// ---- shared header / footer ----
const NAV = [['Projects', 'index.html', 'home'], ['Notes', 'notes.html', 'notes'], ['Resources', 'references.html', 'resources'], ['About', 'about.html', 'about']];
$('#hdr').innerHTML = `<div class="bar"><a class="brand" href="index.html">${esc(SITE.name.toLowerCase())}<span>.</span></a><nav>` +
  NAV.map(n => `<a href="${n[1]}" ${(PAGE === n[2] || (PAGE === 'project' && n[2] === 'home')) ? 'aria-current="page"' : ''}>${n[0]}</a>`).join('') +
  `</nav><button id="theme" aria-label="Toggle dark mode"></button></div>`;
const setIcon = () => $('#theme').textContent = document.documentElement.dataset.theme === 'dark' ? '☀' : '☾';
setIcon();
$('#theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; try { localStorage.setItem('t', t); } catch (e) {}
  setIcon(); if (PAGE === 'home') initMarkets();
};
$('#foot').innerHTML = `<span>© ${new Date().getFullYear()} ${esc(SITE.name)}</span>` + (SITE.cv ? [...SITE.links, ['CV', SITE.cv]] : SITE.links).map(l => `<a href="${l[1]}">${l[0]}</a>`).join('');

// ---- global: lightbox, keyboard ----
document.addEventListener('click', e => {
  const i = e.target.closest('figure img'); if (!i) return;
  const o = document.createElement('div'); o.className = 'lb'; o.innerHTML = `<img src="${i.src}" alt="">`; o.onclick = () => o.remove(); document.body.appendChild(o);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const l = $('.lb'); if (l) l.remove(); }
  if (e.key === '/' && $('#q') && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); }
});

// ---- live markets (TradingView) ----
function tvWidget(mountId, name, config) {
  const el = $('#' + mountId); if (!el) return; el.innerHTML = '';
  const box = document.createElement('div'); box.className = 'tradingview-widget-container';
  const s = document.createElement('script'); s.async = true;
  s.src = 'https://s3.tradingview.com/external-embedding/embed-widget-' + name + '.js';
  s.innerHTML = JSON.stringify(Object.assign({ colorTheme: document.documentElement.dataset.theme, isTransparent: true, locale: 'en' }, config));
  box.appendChild(s); el.appendChild(box);
}
function initMarkets() {
  if (!LIVE.apiKey) tvWidget('ticker', 'ticker-tape', { symbols: MARKETS.ticker.map(t => ({ title: t[0], proName: t[1] })), showSymbolLogo: false, displayMode: 'adaptive' });
  tvWidget('chart', 'symbol-overview', { symbols: MARKETS.chart.map(t => [t[0], t[1] + '|1D']), chartType: 'area', lineWidth: 2, width: '100%', height: 380,
    autosize: false, showVolume: false, dateRanges: ['1d|1', '1m|30', '3m|60', '12m|1D', '60m|1W', 'all|1M'] });
  setTimeout(() => { const w = $('#mk-warn'); if (w) w.hidden = !!document.querySelector('#chart iframe'); }, 6000);   // say so if the widget never appeared
}

// ---- home ----
if (PAGE === 'home') {
  const cv = SITE.cv ? ['CV', SITE.cv] : null;
  $('#hero').innerHTML = `${SITE.role ? `<p class="eyebrow">${esc(SITE.role)}</p>` : ''}<h1>${esc(SITE.name)}</h1>${SITE.tagline ? `<p class="sub">${esc(SITE.tagline)}</p>` : ''}
    <div class="cta"><a class="btn primary" href="#projects">View projects</a><a class="btn" href="notes.html">Read my notes</a>${cv ? `<a class="btn" href="${cv[1]}">CV</a>` : ''}</div>
    <div class="stats">${SITE.highlights.map(h => `<div class="stat"><b>${esc(h[0])}</b><span>${esc(h[1])}</span></div>`).join('')}</div>`;
  const dev = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
  if (LIVE.apiKey) { $('#live-sec').hidden = false; $('#ticker').hidden = true; startLive('live', LIVE); } else if (dev) $('#live-setup').hidden = false;
  initMarkets();
  let cat = 'All', q = '';
  const match = p => (cat === 'All' || p.category === cat) && (!q || (p.title + ' ' + p.summary + ' ' + p.tags.join(' ') + ' ' + p.category).toLowerCase().includes(q));
  const card = p => `<a class="card" style="--h:${hue(p.category)}" href="project.html?id=${p.id}">${p.thumb ? `<img class="thumb" src="${p.thumb}" alt="" loading="lazy">` : `<div class="thumb ph"><span>${esc(p.tags[0])}</span></div>`}
    <div class="cbody"><span class="badge">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="tags">${p.tags.slice(0, 4).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div></a>`;
  const grouped = PROJECTS.length / CATEGORIES.length >= 1.5;   // numbered headers appear once categories hold 2+ projects on average
  const draw = () => {
    $('#chips').innerHTML = ['All', ...CATEGORIES].map(c => `<button class="chip ${c === cat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}<small>${c === 'All' ? PROJECTS.length : PROJECTS.filter(p => p.category === c).length}</small></button>`).join('');
    const items = ordered().filter(match);
    $('#list').innerHTML = !items.length ? '<p class="empty">No projects match your search.</p>' : grouped
      ? CATEGORIES.map((c, i) => { const g = items.filter(p => p.category === c); return g.length ? `<h2 class="cat"><small>${String(i + 1).padStart(2, '0')}</small>${esc(c)}</h2><div class="grid">${g.map(card).join('')}</div>` : ''; }).join('')
      : `<div class="grid" style="margin-top:18px">${items.map(card).join('')}</div>`;
    document.querySelectorAll('.chip').forEach(b => b.onclick = () => { cat = b.dataset.c; draw(); });
  };
  $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  draw();
}

// ---- project detail ----
function renderProject(p) {
  const o = ordered(), i = o.indexOf(p), prev = o[i - 1], next = o[i + 1];
  const table = t => `<h2>${esc(t.title)}</h2><div class="scroll"><table class="tbl"><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr class="${/ensemble|targeted/i.test(r[0]) ? 'hl' : ''}">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}`;
  const links = (p.links || [['View on GitHub', p.repo]]).map(l => `<li><a href="${l[1]}">${esc(l[0])}</a></li>`).join('');
  return `<p class="crumb"><a href="index.html#projects">← All projects</a></p><span class="badge" style="--h:${hue(p.category)}">${esc(p.category)}</span>
    <h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p>
    ${p.stats ? `<div class="tiles">${p.stats.map(s => `<div class="tile"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>` : ''}
    ${p.story ? `<dl class="story">${[['Problem', 'problem'], ['Method', 'method'], ['Result', 'result'], ['Limitation', 'limitation'], ['Next', 'next']].map(([l, k]) => `<div><dt>${l}</dt><dd>${esc(p.story[k])}</dd></div>`).join('')}</dl>` : ''}
    <h2>What I did</h2><ul>${p.details.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${p.interactive ? `<h2>${p.interactive.type === 'bs' ? 'Try it: Black-Scholes calculator' : 'Explore the results'}</h2><div id="ichart" class="ichart"></div>` : ''}
    ${(p.tables || []).map(table).join('')}
    ${(p.images || []).map(m => `<figure><img src="${m.src}" alt="${esc(m.caption)}" loading="lazy"><figcaption>${esc(m.caption)} <em>(click to enlarge)</em></figcaption></figure>`).join('')}
    ${p.caveat ? `<div class="callout"><b>Caveat.</b> ${esc(p.caveat)}</div>` : ''}
    ${p.notes ? `<p><a href="${p.notes}">Read the notes →</a></p>` : ''}
    <h2>Code and data</h2><ul>${links}</ul><div class="tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <div class="pager">${prev ? `<a href="project.html?id=${prev.id}"><small>← Previous</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="r" href="project.html?id=${next.id}"><small>Next →</small>${esc(next.title)}</a>` : '<span></span>'}</div>`;
}
if (PAGE === 'project') {
  const p = PROJECTS.find(x => x.id === new URLSearchParams(location.search).get('id'));
  if (!p) $('#body').innerHTML = '<h1>Not found</h1><p><a href="index.html">Back to projects</a></p>';
  else {
    document.title = p.title + ' · ' + SITE.name; $('#body').innerHTML = renderProject(p);
    if (p.interactive) (p.interactive.type === 'bs' ? drawBSCalculator : drawInteractive)('ichart', p.interactive);
  }
}

// ---- resources ----
if (PAGE === 'resources') {
  const g = (items, fn) => `<div class="grid">${items.map(fn).join('')}</div>`;
  $('#refs').innerHTML = '<h2 class="sec">Quick-reference notes</h2>' + g(NOTES, n => `<a class="card" href="notes.html?id=${n.id}"><div class="cbody"><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p></div></a>`) +
    '<h2 class="sec">Books</h2>' + g(REFERENCES, r => `<div class="card ${r.star ? 'star' : ''}"><div class="cbody"><h3>${esc(r.title)}${r.star ? ' ★' : ''}</h3><p><b>${esc(r.author)}</b><br>${esc(r.note)}</p></div></div>`) +
    COURSES.map(c => `<h2 class="sec">${esc(c.area)} courses</h2>` + g(c.items, x => `<div class="card"><div class="cbody"><h3>${esc(x.name)}</h3><p><b>${esc(x.inst)}</b> · ${esc(x.year)}<br>${esc(x.topics)}</p></div></div>`)).join('');
}

// ---- notes ----
async function renderNote() {
  const el = $('#note'), id = new URLSearchParams(location.search).get('id');
  if (!id) { el.innerHTML = '<h1>Notes</h1><p class="lead">Quick-reference notes I keep in this repo.</p><h2 class="sec">All notes</h2>' +
    `<div class="grid">${NOTES.map(n => `<a class="card" href="notes.html?id=${n.id}"><div class="cbody"><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p></div></a>`).join('')}</div>`; return; }
  const n = NOTES.find(x => x.id === id);
  if (!n) { el.innerHTML = '<h1>Not found</h1><p><a href="notes.html">All notes</a></p>'; return; }
  try {
    const md = await (await fetch(n.file)).text(), maths = [], keep = m => (maths.push(m), '@@M' + (maths.length - 1) + '@@');
    const src = md.replace(/\$\$[\s\S]+?\$\$/g, keep).replace(/\$[^$\n]+?\$/g, keep);   // shield math from markdown
    el.innerHTML = `<div class="notelayout"><article class="prose" id="doc">${marked.parse(src).replace(/@@M(\d+)@@/g, (_, i) => maths[i])}</article><aside class="toc" id="toc"></aside></div>`;
    document.title = n.title + ' · ' + SITE.name;
    const doc = $('#doc'), mins = Math.max(1, Math.round(md.split(/\s+/).length / 200));
    doc.querySelector('h1').insertAdjacentHTML('afterend', `<p class="meta">${mins} min read · <a href="${n.file}">raw markdown</a> · <a href="notes.html">all notes</a></p>`);
    const hs = [...doc.querySelectorAll('h2')];
    hs.forEach(h => { h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); h.insertAdjacentHTML('beforeend', `<a class="anchor" href="#${h.id}">#</a>`); });
    $('#toc').innerHTML = '<b>On this page</b>' + hs.map(h => `<a href="#${h.id}">${esc(h.textContent.replace(/#$/, '').replace(/\$/g, ''))}</a>`).join('');
    renderMathInElement(doc, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }] });
    if ('IntersectionObserver' in window) {
      const links = [...document.querySelectorAll('#toc a')];
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-80px 0px -70% 0px' });
      hs.forEach(h => io.observe(h));
    }
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
  } catch (e) { el.innerHTML = '<p>Could not load the note. Serve the site over http (python3 serve.py).</p>'; }
}
if (PAGE === 'notes') addEventListener('load', renderNote);
