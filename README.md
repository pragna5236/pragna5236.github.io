# Portfolio website

A static site (no build step) for my MFE application: a projects page, quick-reference notes, resources and live market quotes. Each project lives in its own repository and this site links to them:

| Project | Repository |
|---|---|
| Portfolio research (5 stages) | `mfe-portfolio-research` |
| Option pricing engine | `option-pricing-engine` |
| Limit order book (C++) | `limit-order-book` |

## Run locally
```bash
python3 serve.py        # serves this folder from anywhere, opens the site, and prints the path of any missing page
```

## Where things are
- `data.js`: all content (projects, notes list, books, courses, market symbols, live-quote settings)
- `assets/research/` and `assets/pricing/`: figures and CSVs copied from the project repositories for the interactive charts. If you rerun a project, copy the new files here and update the numbers in `data.js`.
- `notes/*.md`: markdown notes with LaTeX, rendered by `notes.html`
- `og.png`: link-preview image; regenerate with `python scripts/make_og.py "Pragna Nalla"`
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## Tests
```bash
pip install -r requirements-dev.txt
pytest -q               # link, data and JavaScript checks; browser tests run only if Playwright is installed
```

## Live quotes
Set `LIVE.apiKey` in `data.js` (free key from finnhub.io) for streaming US stock and ETF prices. The key is visible to site visitors, so treat it as public. Without a key the page falls back to TradingView widgets.
