"""Regenerates og.png (the social link-preview image): python scripts/make_og.py "Your Full Name" """
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
name = sys.argv[1] if len(sys.argv) > 1 else "Pragna Nalla"
r = pd.read_csv(ROOT / "assets/research/fair_comparison_daily_returns.csv", index_col="Date", parse_dates=True)
c = (1 + r[["Ensemble", "S&P500"]]).cumprod()
fig = plt.figure(figsize=(12, 6.3), dpi=100, facecolor="#0b0f14")
fig.text(.06, .70, name, color="#e8ecf2", fontsize=54, fontweight="bold")
fig.text(.06, .58, "MFE portfolio", color="#5eead4", fontsize=26)
fig.text(.06, .43, "Portfolio construction, derivatives pricing\nand rigorous backtesting", color="#98a2b3", fontsize=22, linespacing=1.4)
ax = fig.add_axes([.56, .2, .38, .6], facecolor="#0b0f14")
ax.plot(c.index, c["Ensemble"], color="#5eead4", lw=3); ax.plot(c.index, c["S&P500"], color="#ff8a5c", lw=3)
for s in ax.spines.values(): s.set_visible(False)
ax.set_xticks([]); ax.set_yticks([]); ax.text(.02, .02, "held-out test: ensemble vs S&P 500", transform=ax.transAxes, color="#98a2b3", fontsize=13)
fig.savefig(ROOT / "og.png", facecolor="#0b0f14"); print("og.png written for", name)
