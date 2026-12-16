// ====== EDIT THIS FILE: it is the only place you need to change content ======
const SITE = {
  name: "Pragna Nalla",
  role: "",
  highlights: [["5","research stages, from Markowitz to a volatility-targeted ensemble"],["14","global assets studied"],["1,028","held-out test days, frozen pre-test weights"],["49","automated Python tests, plus 600k fuzzed order-book operations"]],
  tagline: "",
  cv: "pragna_resume.pdf",   // put your CV in the repo root and set e.g. cv: "cv.pdf" to show a CV button and footer link
  links: [
    ["GitHub", "https://github.com/pragna5236"],
    ["LinkedIn", "https://linkedin.com/in/pragna-nalla-110561225"],
    ["Email", "mailto:pragnamadhu2002@gmail.com"]
  ]
};

const CATEGORIES = ["Portfolio Optimisation", "Covariance Estimation", "Strategy Ensembles", "Backtesting & Validation", "Risk Management", "Machine Learning in Finance", "Derivatives Pricing", "Systems & Engineering"];

// Text is free to edit. Numbers on the research and pricing pages were generated from the result files in the repo.
const PROJECTS = [
 {
  "id": "markowitz-baseline",
  "category": "Portfolio Optimisation",
  "title": "1. Markowitz Baseline",
  "summary": "Efficient frontier and rolling minimum-variance weights across 15 global equity, gold, bond and volatility series. The first pass, and the one that made me question covariance quality and backtest validity.",
  "tags": [
   "Python",
   "pandas",
   "SciPy",
   "Markowitz"
  ],
  "repo": "https://github.com/pragna5236/mfe-portfolio-research/blob/main/01_markowitz_baseline.ipynb",
  "details": [
   "Downloaded 15 equity-index, gold, bond and volatility series from Yahoo Finance (2007-01-01 to 2025-12-31 requested), keeping only dates with complete data.",
   "Built an efficient frontier and solved long-only, per-asset-capped minimum-volatility allocations with SLSQP.",
   "Applied rolling weights (240-day lookback, monthly rebalance) and compared against the S&P 500; estimated STI's beta to the S&P 500 at 0.33 as a regression exercise."
  ],
  "caveat": "The frontier code mixes annualised returns with a covariance that is not annualised on the same basis, and the notebook's claim that the MVP beat the S&P 500 has no date-aligned table behind it. I treat this stage as exploratory; stage 2 tests the idea properly.",
  "links": [
   [
    "Notebook 01: Markowitz baseline",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/01_markowitz_baseline.ipynb"
   ],
   [
    "functions.py (helpers)",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/functions.py"
   ],
   [
    "quant_risk/ (support package)",
    "https://github.com/pragna5236/mfe-portfolio-research/tree/main/quant_risk/"
   ]
  ],
  "stats": [
   [
    "15",
    "assets in the universe"
   ],
   [
    "240 days",
    "rolling lookback"
   ],
   [
    "Monthly",
    "rebalancing"
   ]
  ],
  "story": {
   "problem": "Can a minimum-variance mix of global indices, gold and bonds match the S&P 500 with less risk?",
   "method": "Efficient frontier plus rolling long-only minimum-variance weights (SLSQP, 240-day lookback, monthly rebalance).",
   "result": "A working optimiser and the questions that drove stages 2 to 5. No validated performance claim is made at this stage.",
   "limitation": "Frontier units were inconsistent and the MVP-vs-S&P comparison was not date-aligned. stage1_plot_fixes.py has corrected plotting code.",
   "next": "Re-plot the frontier with consistent annualisation and re-run the comparison on aligned dates."
  }
 },
 {
  "id": "shrinkage-walk-forward",
  "category": "Covariance Estimation",
  "title": "2. Covariance Shrinkage and Walk-Forward Test",
  "summary": "Ledoit-Wolf vs sample covariance, then a chronological test of the minimum-variance portfolio. It had lower volatility but a negative CAGR against the S&P 500 in 2022 to 2026.",
  "tags": [
   "Python",
   "pandas",
   "SciPy",
   "scikit-learn",
   "Ledoit-Wolf"
  ],
  "thumb": "assets/research/covariance_diagnostic.png",
  "repo": "https://github.com/pragna5236/mfe-portfolio-research/blob/main/02_shrinkage_and_walk_forward.ipynb",
  "details": [
   "14 assets, 2015-01-05 to 2026-11-27 (3,097 daily prices); compared sample covariance with Ledoit-Wolf shrinkage.",
   "Long-only rolling minimum-variance optimiser: 240-day lookback, 5-day rebalancing, 7% annual target return.",
   "Split chronologically at 2021-12-31 and evaluated on the aligned test period, 2022-01-03 to 2026-11-27 (1,277 observations for both MVP and S&P 500).",
   "Shrinkage cut the covariance condition number about 7x (18,408 to 2,641), but better conditioning did not rescue performance: the hypothesis that lower variance means a better portfolio was wrong."
  ],
  "tables": [
   {
    "title": "Aligned test-period results",
    "head": [
     "Metric",
     "Rolling MVP",
     "S&P 500"
    ],
    "rows": [
     [
      "CAGR",
      "-4.14%",
      "7.20%"
     ],
     [
      "Annualised volatility",
      "10.99%",
      "17.07%"
     ],
     [
      "Sharpe ratio",
      "-0.511",
      "0.375"
     ],
     [
      "Sortino ratio",
      "-0.425",
      "0.374"
     ],
     [
      "Maximum drawdown",
      "-40.73%",
      "-27.11%"
     ],
     [
      "Win rate",
      "55.05%",
      "50.67%"
     ]
    ],
    "note": "Lower volatility and a higher share of positive days, but negative CAGR and a deeper drawdown than the benchmark."
   },
   {
    "title": "Covariance diagnostic (full sample)",
    "head": [
     "Diagnostic",
     "Result"
    ],
    "rows": [
     [
      "Ledoit-Wolf shrinkage intensity",
      "0.0038"
     ],
     [
      "Condition number, sample",
      "18,407.6"
     ],
     [
      "Condition number, Ledoit-Wolf",
      "2,641.4"
     ],
     [
      "Rolling shrinkage, mean / min / max",
      "0.0383 / 0.0134 / 0.1260"
     ]
    ]
   }
  ],
  "images": [
   {
    "src": "assets/research/backtest_results.png",
    "caption": "Full-sample view with the 2021-12-31 train/test split (dashed). Conclusions use only the aligned test-period metrics above."
   },
   {
    "src": "assets/research/covariance_diagnostic.png",
    "caption": "Eigenvalues and correlation heatmaps, sample vs Ledoit-Wolf. Shrinkage mostly lifts the smallest eigenvalues."
   },
   {
    "src": "assets/research/shrinkage_over_time.png",
    "caption": "Rolling Ledoit-Wolf shrinkage intensity; estimation noise is not constant over time."
   }
  ],
  "links": [
   [
    "Notebook 02: shrinkage and walk-forward",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/02_shrinkage_and_walk_forward.ipynb"
   ]
  ],
  "stats": [
   [
    "7x",
    "lower condition number"
   ],
   [
    "-4.14%",
    "MVP test CAGR"
   ],
   [
    "7.20%",
    "S&P 500 test CAGR"
   ]
  ],
  "story": {
   "problem": "Is the sample covariance too noisy, and does a better-conditioned matrix give a better portfolio?",
   "method": "Ledoit-Wolf shrinkage against the sample estimate, a chronological split at 2021-12-31 and an aligned test period.",
   "result": "Conditioning improved about 7x, but test CAGR was -4.14% for the MVP against 7.20% for the S&P 500 (Sharpe -0.51 vs 0.38).",
   "limitation": "One test window, and I did not isolate why the MVP drew down by 40.73%.",
   "next": "Add regime analysis and repeat on an investable ETF universe."
  }
 },
 {
  "id": "multi-strategy-ensemble",
  "category": "Strategy Ensembles",
  "title": "3. Multi-Strategy Ensemble",
  "summary": "Eight allocation methods blended into a rolling ensemble. Investigating the result showed the validation design leaked future information, so I report its metrics as exploratory only.",
  "tags": [
   "Python",
   "pandas",
   "SciPy",
   "Black-Litterman",
   "Risk parity"
  ],
  "thumb": "assets/research/rolling_ensemble_cumulative_returns.png",
  "repo": "https://github.com/pragna5236/mfe-portfolio-research/blob/main/03_multi_strategy_ensemble.ipynb",
  "details": [
   "Compared equal weight, sample and Ledoit-Wolf minimum variance, inverse volatility, risk parity, mean-variance, Black-Litterman and momentum on the 14-asset universe.",
   "Optimised ensemble meta-weights on 63-day validation folds, then ran a rolling backtest: 240-day lookback, 21-day rebalance, nominal 50% weight cap, 0.1% transaction cost.",
   "In the in-sample static table, momentum had 125% volatility and a -78% drawdown, and its largest holding was the VIX index, which is not directly investable. That is a good example of why the inputs matter."
  ],
  "tables": [
   {
    "title": "Rolling ensemble output (rerun December 2026)",
    "head": [
     "Metric",
     "Result"
    ],
    "rows": [
     [
      "Annual return",
      "2.70%"
     ],
     [
      "Annualised volatility",
      "5.39%"
     ],
     [
      "Sharpe (mean log return / volatility, no risk-free rate)",
      "0.495"
     ],
     [
      "Maximum drawdown",
      "-16.45%"
     ],
     [
      "Total turnover",
      "17.93"
     ]
    ],
    "note": "Rerun on 12 December 2026 with the corrected optimisers, drawdown as a percentage of the peak, and data ending 2026-11-27. The first 240 days hold no position and count as zero-return days."
   },
   {
    "title": "Ensemble meta-weights",
    "head": [
     "Component",
     "Weight"
    ],
    "rows": [
     [
      "Equal weight",
      "4.62%"
     ],
     [
      "Min-variance (sample)",
      "44.40%"
     ],
     [
      "Min-variance (Ledoit-Wolf)",
      "13.34%"
     ],
     [
      "Inverse volatility",
      "8.59%"
     ],
     [
      "Risk parity",
      "1.97%"
     ],
     [
      "Mean-variance",
      "8.77%"
     ],
     [
      "Black-Litterman",
      "8.48%"
     ],
     [
      "Momentum",
      "9.82%"
     ]
    ]
   }
  ],
  "images": [
   {
    "src": "assets/research/rolling_ensemble_cumulative_returns.png",
    "caption": "Rolling ensemble, net of costs. Exploratory: not a strict out-of-sample result (see caveat)."
   }
  ],
  "caveat": "Meta-weights were averaged across validation folds spanning the whole data period and then used to backtest that same period, so later data influenced earlier allocations. These metrics are not a strict out-of-sample estimate, and the 50% cap is applied by clipping then renormalising, so it is not guaranteed. Stage 4 fixes the validation problem.",
  "links": [
   [
    "Notebook 03: multi-strategy ensemble",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/03_multi_strategy_ensemble.ipynb"
   ]
  ],
  "stats": [
   [
    "8",
    "strategies blended"
   ],
   [
    "0.50",
    "Sharpe (exploratory)"
   ],
   [
    "-16.45%",
    "max drawdown"
   ]
  ],
  "story": {
   "problem": "Can blending several allocation rules beat any single one?",
   "method": "Eight strategies combined with meta-weights fitted on 63-day validation folds, then a rolling backtest with costs.",
   "result": "The rerun returned 2.70% a year at 5.39% volatility (Sharpe 0.50, max drawdown -16.45%).",
   "limitation": "Validation folds spanned the whole sample, so those metrics are not out-of-sample.",
   "next": "Freeze the weights before the test period, which is what stage 4 does."
  }
 },
 {
  "id": "fair-walk-forward",
  "category": "Backtesting & Validation",
  "title": "4. Fair Walk-Forward Comparison",
  "summary": "A held-out 2022 to 2026 test with ensemble weights frozen before the test, common dates and common costs. Ensemble Sharpe 0.92 vs 0.59 for the S&P 500, but CAGR 5.4% vs 9.0%.",
  "tags": [
   "Python",
   "pandas",
   "SciPy",
   "Backtesting",
   "yfinance"
  ],
  "thumb": "assets/research/fair_comparison_cumulative.png",
  "repo": "https://github.com/pragna5236/mfe-portfolio-research/blob/main/04_fair_walk_forward_comparison.ipynb",
  "details": [
   "Calibrated ensemble meta-weights only on 19 validation folds (63 observations each) from 2016-02-22 to 2021-10-15, then froze them for the test.",
   "Frozen weights: 40.46% sample-covariance minimum variance, 9.54% inverse volatility, 50.00% risk parity (capped at 50%); all other components zero.",
   "Test period: the same 1,028 observations (2022-01-04 to 2026-11-27) for every strategy and the benchmark. Allocations use only the preceding 240 observations, rebalance every 21, and a hard 50% max weight.",
   "Dropped the VIX index as non-investable and applied one 0.1% transaction-cost convention to every strategy and the benchmark.",
   "Result: mean-variance had the highest CAGR, followed by the S&P 500, with about five times the turnover of minimum variance. The ensemble had lower volatility and drawdown than the S&P 500 and a higher Sharpe. The numbers show trade-offs, not a universally better strategy."
  ],
  "tables": [
   {
    "title": "Test-period results (net of costs, 1,028 observations)",
    "head": [
     "Strategy",
     "CAGR",
     "Volatility",
     "Sharpe (rf=0)",
     "Max drawdown",
     "Turnover"
    ],
    "rows": [
     [
      "Equal weight",
      "7.04%",
      "10.17%",
      "0.720",
      "-19.07%",
      "1.000"
     ],
     [
      "Min-variance (sample cov.)",
      "4.19%",
      "4.54%",
      "0.926",
      "-11.03%",
      "4.689"
     ],
     [
      "Min-variance (Ledoit-Wolf)",
      "4.55%",
      "4.58%",
      "0.995",
      "-11.00%",
      "4.227"
     ],
     [
      "Inverse volatility",
      "6.74%",
      "7.82%",
      "0.874",
      "-15.74%",
      "2.268"
     ],
     [
      "Risk parity",
      "6.02%",
      "6.90%",
      "0.882",
      "-14.87%",
      "2.785"
     ],
     [
      "Mean-variance",
      "10.00%",
      "11.37%",
      "0.896",
      "-18.52%",
      "23.093"
     ],
     [
      "Black-Litterman-inspired",
      "8.22%",
      "10.96%",
      "0.775",
      "-21.29%",
      "23.036"
     ],
     [
      "Momentum",
      "6.12%",
      "16.00%",
      "0.452",
      "-26.99%",
      "23.795"
     ],
     [
      "Pre-test calibrated ensemble",
      "5.36%",
      "5.88%",
      "0.919",
      "-13.38%",
      "3.389"
     ],
     [
      "S&P 500 buy-and-hold",
      "8.99%",
      "16.88%",
      "0.594",
      "-25.38%",
      "1.000"
     ]
    ],
    "note": "Corrected December 2026: CAGR is now measured on calendar time, and volatility and Sharpe are annualised with the measured 209.5 observations a year (the complete-case panel has about 210, not 252). Weights, daily returns, drawdowns and turnover are unchanged."
   }
  ],
  "images": [
   {
    "src": "assets/research/fair_comparison_cumulative.png",
    "caption": "Cumulative net returns on the common test dates, generated from fair_comparison_daily_returns.csv."
   }
  ],
  "caveat": "Historical backtest on adjusted closes, not live performance. Several inputs are indices rather than tradable funds, and costs are a flat percentage of turnover with no spread, impact, tax or financing model.",
  "links": [
   [
    "Notebook 04: fair comparison",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/04_fair_walk_forward_comparison.ipynb"
   ],
   [
    "fair_walk_forward_backtest.py",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/fair_walk_forward_backtest.py"
   ],
   [
    "Metrics CSV",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/fair_comparison_metrics.csv"
   ],
   [
    "Daily returns CSV",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/fair_comparison_daily_returns.csv"
   ],
   [
    "Frozen pre-test ensemble weights",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/pretest_ensemble_weights.csv"
   ]
  ],
  "stats": [
   [
    "0.92 vs 0.59",
    "Sharpe: ensemble vs S&P 500"
   ],
   [
    "5.4% vs 9.0%",
    "CAGR"
   ],
   [
    "-13.4% vs -25.4%",
    "max drawdown"
   ]
  ],
  "story": {
   "problem": "Is the ensemble better than the benchmark when the test is fair?",
   "method": "Meta-weights calibrated only before 2022, then identical dates, costs and rebalance rules for every strategy over 1,028 test days.",
   "result": "Sharpe 0.92 vs 0.59 and max drawdown -13.38% vs -25.38%, but CAGR 5.36% vs 8.99%: a risk trade-off, not a win.",
   "limitation": "Several inputs are indices rather than tradable funds, costs are a flat percentage, and there is a single holdout.",
   "next": "Move to an investable ETF universe and pre-declare sensitivity tests on development data."
  },
  "interactive": {
   "csv": "assets/research/fair_comparison_daily_returns.csv",
   "title": "Cumulative net returns by strategy",
   "note": "Net of costs, 1,028 test days.",
   "series": [
    {
     "key": "Ensemble",
     "label": "Ensemble",
     "on": true
    },
    {
     "key": "S&P500",
     "label": "S&P 500",
     "on": true
    },
    {
     "key": "MinVarLedoitWolf",
     "label": "Min-variance (Ledoit-Wolf)",
     "on": true
    },
    {
     "key": "EqualWeight",
     "label": "Equal weight",
     "on": false
    },
    {
     "key": "MinVarSample",
     "label": "Min-variance (sample)",
     "on": false
    },
    {
     "key": "InvVol",
     "label": "Inverse volatility",
     "on": false
    },
    {
     "key": "RiskParity",
     "label": "Risk parity",
     "on": false
    },
    {
     "key": "MeanVariance",
     "label": "Mean-variance",
     "on": false
    },
    {
     "key": "BlackLitterman",
     "label": "Black-Litterman",
     "on": false
    },
    {
     "key": "Momentum",
     "label": "Momentum",
     "on": false
    }
   ]
  }
 },
 {
  "id": "volatility-targeting",
  "category": "Risk Management",
  "title": "5. Volatility-Targeted Ensemble",
  "summary": "Does a pre-set 10% volatility budget improve the ensemble? It raised volatility but cut CAGR and Sharpe after financing and costs: scaling risk is not the same as creating alpha.",
  "tags": [
   "Python",
   "pandas",
   "SciPy",
   "Leverage",
   "Risk targeting"
  ],
  "thumb": "assets/research/volatility_targeting_overlay.png",
  "repo": "https://github.com/pragna5236/mfe-portfolio-research/blob/main/05_volatility_targeting.ipynb",
  "details": [
   "Same held-out period and frozen pre-test weights as stage 4; target, lookback and leverage were fixed in advance.",
   "Exposure is set every 21 observations from the prior 60 daily ensemble returns, so a day's return never sets its own exposure. Gross exposure is capped at 1.5x.",
   "Charged a 5% annual borrowing rate above 1x, the 0.1% cost on exposure changes, and assumed idle cash earns 0%.",
   "The overlay averaged 1.45x exposure and sat at the 1.5x cap on 77.5% of test days, so it behaved more like constant leverage than a dynamic target."
  ],
  "tables": [
   {
    "title": "Volatility targeting vs fixed ensemble (1,028 observations)",
    "head": [
     "Strategy",
     "CAGR",
     "Volatility",
     "Sharpe (rf=0)",
     "Max drawdown"
    ],
    "rows": [
     [
      "Fixed ensemble",
      "5.36%",
      "5.88%",
      "0.919",
      "-13.38%"
     ],
     [
      "Volatility-targeted ensemble",
      "4.82%",
      "8.66%",
      "0.587",
      "-20.72%"
     ],
     [
      "S&P 500 buy-and-hold",
      "8.99%",
      "16.88%",
      "0.594",
      "-25.38%"
     ]
    ],
    "note": "Corrected December 2026 with the measured annualisation from stage 4. The overlay's volatility estimate and borrowing charge now use the same measured frequency, so its exposures and returns were rebuilt."
   }
  ],
  "images": [
   {
    "src": "assets/research/volatility_targeting_overlay.png",
    "caption": "Growth of 1 on the test dates (top) and daily exposure to the fixed ensemble (bottom)."
   }
  ],
  "caveat": "The 2022-onward holdout should not be reused to tune the target, leverage or lookback. A better next step is to define an investable ETF universe and pre-declare sensitivity tests on development data before using a new untouched test period.",
  "links": [
   [
    "Notebook 05: volatility targeting",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/05_volatility_targeting.ipynb"
   ],
   [
    "volatility_targeting_backtest.py",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/volatility_targeting_backtest.py"
   ],
   [
    "Metrics CSV",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/volatility_targeting_metrics.csv"
   ],
   [
    "Exposure CSV",
    "https://github.com/pragna5236/mfe-portfolio-research/blob/main/volatility_targeting_exposure.csv"
   ]
  ],
  "stats": [
   [
    "1.45x",
    "average exposure"
   ],
   [
    "77.5%",
    "days at the 1.5x cap"
   ],
   [
    "0.59 vs 0.92",
    "Sharpe: targeted vs fixed"
   ]
  ],
  "story": {
   "problem": "Does a pre-set 10% volatility budget improve the fair ensemble?",
   "method": "Exposure from the prior 60 days, capped at 1.5x, with 5% borrowing and 0.1% turnover costs, all fixed in advance.",
   "result": "Volatility rose to 8.66% from 5.88%, while CAGR fell to 4.82% from 5.36% and Sharpe to 0.59 from 0.92.",
   "limitation": "The overlay sat at the 1.5x cap on 77.5% of days, and the holdout has now been used twice.",
   "next": "Tune target and lookback on development data only, then test once on a new untouched period."
  },
  "interactive": {
   "csv": "assets/research/volatility_targeting_daily_returns.csv",
   "title": "Fixed vs volatility-targeted ensemble",
   "note": "Net of costs, financing and turnover.",
   "series": [
    {
     "key": "S&P500",
     "label": "S&P 500",
     "on": true
    },
    {
     "key": "Ensemble",
     "label": "Fixed ensemble",
     "on": true
    },
    {
     "key": "VolTargetedEnsemble",
     "label": "Volatility-targeted ensemble",
     "on": true
    }
   ]
  }
 },
 {
  "id": "derivatives-pricing",
  "category": "Derivatives Pricing",
  "title": "Option Pricing Engine: Closed Form, Trees and Monte Carlo",
  "summary": "Black-Scholes, binomial trees and Monte Carlo agree within sampling error, and variance reduction cuts Monte Carlo variance by 28x for a European call and 1,318x for an Asian option.",
  "tags": [
   "Python",
   "NumPy",
   "SciPy",
   "Monte Carlo"
  ],
  "thumb": "assets/pricing/convergence.png",
  "repo": "https://github.com/pragna5236/option-pricing-engine",
  "interactive": {
   "type": "bs"
  },
  "stats": [
   [
    "28x",
    "variance cut, European call"
   ],
   [
    "1,318x",
    "variance cut, Asian option"
   ],
   [
    "16",
    "unit tests"
   ]
  ],
  "story": {
   "problem": "Do closed-form, lattice and simulation methods agree, and how much does variance reduction help?",
   "method": "Black-Scholes with Greeks and implied volatility, CRR binomial trees (European and American), Monte Carlo with antithetic and control variates, and an arithmetic Asian option controlled by its closed-form geometric counterpart.",
   "result": "Tree error falls like 1/N (0.0200 at N=100, 0.0004 at N=5,000); analytic Greeks match finite differences to within 1e-6.",
   "limitation": "Constant volatility and rates, so no volatility smile or stochastic volatility. Variance ratios measure statistical efficiency per draw, not run time.",
   "next": "Add a local- or stochastic-volatility model (for example Heston) and calibrate it to an implied volatility surface."
  },
  "details": [
   "Implemented Black-Scholes prices and Greeks, implied volatility by Brent's method, CRR binomial trees (European and American) and Monte Carlo pricers with antithetic and control variates.",
   "Validated against closed forms and each other: put-call parity, a one-fixing geometric Asian reducing exactly to Black-Scholes, Greeks against central finite differences, and Monte Carlo within four standard errors of the exact price.",
   "At-the-money call (S=K=100, T=1, r=5%, sigma=20%): Black-Scholes 10.4506; the American put is worth 6.09 against 5.57 for the European put (N=5,000).",
   "Every number and figure on this page is produced by run_experiments.py (option-pricing-engine repository) with fixed seeds."
  ],
  "tables": [
   {
    "title": "Binomial tree convergence (at-the-money call)",
    "head": [
     "Steps N",
     "CRR call",
     "Absolute error",
     "European put",
     "American put"
    ],
    "rows": [
     [
      "10",
      "10.2534",
      "0.19717",
      "5.3764",
      "6.0043"
     ],
     [
      "25",
      "10.5210",
      "0.07038",
      "5.6439",
      "6.1462"
     ],
     [
      "50",
      "10.4107",
      "0.03989",
      "5.5336",
      "6.0737"
     ],
     [
      "100",
      "10.4306",
      "0.01997",
      "5.5536",
      "6.0824"
     ],
     [
      "250",
      "10.4426",
      "0.00799",
      "5.5655",
      "6.0872"
     ],
     [
      "500",
      "10.4466",
      "0.00400",
      "5.5695",
      "6.0888"
     ],
     [
      "1,000",
      "10.4486",
      "0.00200",
      "5.5715",
      "6.0896"
     ],
     [
      "2,000",
      "10.4496",
      "0.00100",
      "5.5725",
      "6.0900"
     ],
     [
      "5,000",
      "10.4502",
      "0.00040",
      "5.5731",
      "6.0902"
     ]
    ],
    "note": "Exact Black-Scholes call: 10.4506."
   },
   {
    "title": "Monte Carlo variance reduction (200,000 draws; Asian: 100,000 paths, 50 fixings)",
    "head": [
     "Product",
     "Method",
     "Price",
     "Std error",
     "Variance cut"
    ],
    "rows": [
     [
      "European call",
      "Plain",
      "10.4645",
      "0.03294",
      "1.0x"
     ],
     [
      "European call",
      "Antithetic",
      "10.4512",
      "0.02329",
      "2.0x"
     ],
     [
      "European call",
      "Control variate",
      "10.4597",
      "0.01256",
      "6.9x"
     ],
     [
      "European call",
      "Antithetic + control",
      "10.4495",
      "0.00619",
      "28.3x"
     ],
     [
      "Arithmetic Asian call",
      "Plain",
      "5.8505",
      "0.02557",
      "1.0x"
     ],
     [
      "Arithmetic Asian call",
      "Geometric control variate",
      "5.8572",
      "0.00070",
      "1,318.2x"
     ]
    ]
   },
   {
    "title": "Greeks: analytic vs finite difference",
    "head": [
     "Greek",
     "Analytic",
     "Finite difference"
    ],
    "rows": [
     [
      "delta",
      "0.636831",
      "0.636831"
     ],
     [
      "gamma",
      "0.018762",
      "0.018762"
     ],
     [
      "vega",
      "37.524035",
      "37.524034"
     ],
     [
      "theta",
      "-6.414028",
      "-6.414028"
     ],
     [
      "rho",
      "53.232482",
      "53.232481"
     ]
    ]
   }
  ],
  "images": [
   {
    "src": "assets/pricing/convergence.png",
    "caption": "Left: binomial error against Black-Scholes. Right: Monte Carlo standard error against draws, plain vs variance-reduced."
   }
  ],
  "caveat": "The control-variate coefficient is estimated from the same sample, which adds a bias of order 1/n that is negligible here. Results use fixed random seeds for reproducibility, not to hide variability.",
  "links": [
   [
    "pricing.py (library)",
    "https://github.com/pragna5236/option-pricing-engine/blob/main/pricing.py"
   ],
   [
    "run_experiments.py",
    "https://github.com/pragna5236/option-pricing-engine/blob/main/run_experiments.py"
   ],
   [
    "Unit tests",
    "https://github.com/pragna5236/option-pricing-engine/blob/main/tests/test_pricing.py"
   ],
   [
    "Results folder",
    "https://github.com/pragna5236/option-pricing-engine/tree/main/results/"
   ]
  ]
 },
 {
  "id": "limit-order-book",
  "category": "Systems & Engineering",
  "title": "Limit Order Book in C++",
  "summary": "Two matching engines with limit, market, cancel and replace orders: a std::map book and a flat-array book, checked against each other by differential fuzzing and sanitizers, then benchmarked for throughput and tail latency.",
  "tags": [
   "C++17",
   "Data structures",
   "Benchmarking"
  ],
  "repo": "https://github.com/pragna5236/limit-order-book",
  "details": [
   "Price-time priority matching with limit, market (IOC), cancel and cancel/replace operations; reducing quantity at the same price keeps queue priority, anything else loses it.",
   "Map book: std::map price levels, std::list FIFO queues and a hash index for O(1) cancel lookup. Flat book: one array slot per price tick with tracked best bid and ask.",
   "Correctness: unit tests for both books, plus a differential fuzz test of 3 x 200,000 random operations in which both books must agree on every trade and every quote. Built with -Wall -Wextra -Wpedantic -Werror under AddressSanitizer and UBSan.",
   "Benchmark: 1,000,000 mixed operations (55% limit, 15% market, 20% cancel, 10% replace) on a fixed random flow, measured in a throughput pass and a separate per-operation latency pass, repeated 5 times after a warm-up with the two books alternating. Medians and ranges are reported."
  ],
  "stats": [
   [
    "6.5M",
    "ops/s, flat array median (map: 5.1M)"
   ],
   [
    "2.2 µs",
    "p99.9 latency, flat array"
   ],
   [
    "600k",
    "fuzzed operations, 0 mismatches"
   ]
  ],
  "story": {
   "problem": "How should a matching engine store resting orders to match, cancel and replace quickly while staying correct?",
   "method": "Price-time priority with a sorted std::map of levels, and an alternative flat array indexed by price tick. Both are tested together on random order flow.",
   "result": "The flat array's median throughput was higher (6.5M vs 5.1M ops/s, about 27% more), but the run-to-run ranges overlap (flat array 5.4 to 6.8M, map 4.9 to 5.6M), so treat the advantage as modest and machine-dependent. Both produced identical trades (379,647) on the same order flow.",
   "limitation": "Single-threaded, bounded price range for the flat book, synthetic order flow near the mid, and no network or persistence layer.",
   "next": "Pooled allocation instead of per-order list nodes, cache-friendlier level storage, and replaying real market data."
  },
  "tables": [
   {
    "title": "Benchmark (median of 5 runs, one sandbox machine; replace with your own run)",
    "head": [
     "Book",
     "M ops/s (median)",
     "Range",
     "p50 (ns)",
     "p99 (ns)",
     "p99.9 (ns)"
    ],
    "rows": [
     [
      "std::map",
      "5.13",
      "4.89 to 5.57",
      "166",
      "855",
      "2140"
     ],
     [
      "flat array",
      "6.53",
      "5.39 to 6.79",
      "135",
      "820",
      "2210"
     ]
    ],
    "note": "Maximum latency is not reported: isolated outliers of about 20 ms appeared in single runs and are most likely operating-system scheduling noise on a shared machine, though I have not profiled them."
   }
  ],
  "caveat": "Numbers come from one machine and a synthetic order flow, and single runs varied by 20% or more, which is why medians are shown. Run make bench on your own hardware before quoting them.",
  "links": [
   [
    "order_book.hpp (map book)",
    "https://github.com/pragna5236/limit-order-book/blob/main/order_book.hpp"
   ],
   [
    "flat_order_book.hpp",
    "https://github.com/pragna5236/limit-order-book/blob/main/flat_order_book.hpp"
   ],
   [
    "tests.cpp (unit + fuzz)",
    "https://github.com/pragna5236/limit-order-book/blob/main/tests.cpp"
   ],
   [
    "bench.cpp",
    "https://github.com/pragna5236/limit-order-book/blob/main/bench.cpp"
   ],
   [
    "README",
    "https://github.com/pragna5236/limit-order-book/blob/main/README.md"
   ]
  ]
 },
{
 "id": "ml-stat-arb",
 "category": "Machine Learning in Finance",
 "title": "Machine Learning for Statistical Arbitrage",
 "summary": "Does an XGBoost filter that predicts which 2-sigma spread deviations will revert improve an Engle-Granger pairs strategy? A leakage-controlled test on SPY/IVV and XLU/VPU, 2016 to 2026. Answer: no, neither predictively nor economically.",
 "tags": [
  "Cointegration",
  "XGBoost",
  "Pairs trading",
  "Python"
 ],
 "repo": "https://github.com/pragna5236/ml-stat-arb-pairs",
 "thumb": "assets/research/ml-stat-arb/fig3_cumulative_pnl_test.png",
 "details": [
  "Ten years of daily adjusted closes (2,512 aligned days) for SPY/IVV and a secondary pair, XLU/VPU, fixed before any data were downloaded.",
  "OLS log-price hedge ratio fitted on training data only, Engle-Granger test with MacKinnon critical values, AR(1) half-life and a 60-day rolling z-score.",
  "Entry when |z| crosses 2 with the fill at the next close, take-profit when |z| halves, a 10-day time stop and 5 bp per leg per side, on fixed capital with no compounding.",
  "XGBoost on four features behind a sample-size gate set in advance, with hyperparameters chosen by validation Brier score and a 60/20/20 chronological split with purged boundaries. The test period was evaluated once.",
  "Robustness to costs and entry thresholds, a paired block bootstrap and a same-turnover random-filter placebo. 20 unit tests and an independent verifier (30/30 checks)."
 ],
 "stats": [
  [
   "p = 0.007",
   "SPY/IVV cointegration, but a 0.47-day half-life"
  ],
  [
   "0.53",
   "XGBoost test AUC on XLU/VPU"
  ],
  [
   "+0.5 bp",
   "gross profit per SPY/IVV trade vs 10 bp cost"
  ]
 ],
 "story": {
  "problem": "Can a classifier that predicts which spread deviations will revert add predictive or economic value to a conventional cointegration pairs strategy?",
  "method": "Engle-Granger pairs trading with next-close execution and explicit costs, compared with and without an XGBoost trade filter, under a purged chronological split and a single test evaluation.",
  "result": "SPY/IVV is cointegrated, but 79% of deviations had already reverted by the fill, so every signal met the label and the classifier was correctly not trained. On XLU/VPU the filter's validation AUC of 0.68 fell to 0.53 on test. It lost less than the baseline (Sharpe -0.87 vs -1.83) only because it traded 5 times instead of 16: random filters with the same turnover did about as well.",
  "limitation": "Daily closes with no bid-ask data, flat hypothetical costs, one split, very small test samples, and the ML question was tested only on the pair that fails cointegration.",
  "next": "Intraday data for the fast-reverting pair, walk-forward evaluation, and more pairs that pass cointegration."
 },
 "tables": [
  {
   "title": "Test period (Nov 2024 to Nov 2026), 5 bp per leg per side",
   "head": [
    "Strategy",
    "Trades",
    "Net Sharpe (gross)",
    "Annual return",
    "Max drawdown"
   ],
   "rows": [
    [
     "SPY/IVV baseline",
     "29",
     "-4.80 (0.62)",
     "-1.37%",
     "-2.74%"
    ],
    [
     "XLU/VPU baseline",
     "16",
     "-1.83 (0.48)",
     "-0.67%",
     "-1.47%"
    ],
    [
     "XLU/VPU with XGBoost filter",
     "5",
     "-0.87 (0.47)",
     "-0.17%",
     "-0.49%"
    ]
   ],
   "note": "Annual return is on fixed capital. The filter's gross Sharpe equals the baseline's; its smaller loss comes from lower turnover."
  }
 ],
 "images": [
  {
   "src": "assets/research/ml-stat-arb/fig1_spread_zscore.png",
   "caption": "Spread and rolling 60-day z-score for both pairs, with the train, validation and test periods."
  },
  {
   "src": "assets/research/ml-stat-arb/fig3_cumulative_pnl_test.png",
   "caption": "Cumulative test-period P&L, net and gross of costs. The XGBoost filter (B) runs only on XLU/VPU."
  }
 ],
 "caveat": "A negative result in one setting: it shows no evidence that this filter helps, not that machine learning cannot help pairs trading.",
 "links": [
  [
   "Research report",
   "https://github.com/pragna5236/ml-stat-arb-pairs/blob/main/research_report.md"
  ],
  [
   "run_experiment.py",
   "https://github.com/pragna5236/ml-stat-arb-pairs/blob/main/run_experiment.py"
  ],
  [
   "src/ (strategy, backtest, model)",
   "https://github.com/pragna5236/ml-stat-arb-pairs/tree/main/src"
  ],
  [
   "results/",
   "https://github.com/pragna5236/ml-stat-arb-pairs/tree/main/results"
  ],
  [
   "README",
   "https://github.com/pragna5236/ml-stat-arb-pairs/blob/main/README.md"
  ]
 ]
},
{
 "id": "uncertainty-aware-ml",
 "category": "Machine Learning in Finance",
 "title": "Uncertainty-Aware ML Predictions for ETF Returns",
 "summary": "Are machine-learning probabilities for 5-day ETF direction (SPY, QQQ, IWM, TLT) calibrated, does abstaining on low-confidence cases help, and does reliability change across volatility regimes? 24 years of data, purged chronological validation and block-bootstrap intervals.",
 "tags": [
  "Calibration",
  "Selective prediction",
  "XGBoost",
  "Python"
 ],
 "repo": "https://github.com/pragna5236/uncertainty-aware-ml-finance",
 "thumb": "assets/research/uncertainty/fig1_calibration_curves.png",
 "details": [
  "Target: whether each ETF's 5-trading-day total return is positive, with ten price and volume features known at time t. Training 2003 to 2017, validation 2017 to 2022, test March 2022 to November 2026 (4,740 asset-weeks), used once.",
  "Models: logistic regression, XGBoost and a per-asset historical-frequency baseline, recalibrated with Platt scaling and isotonic regression fitted on validation rows only.",
  "Selective prediction with confidence thresholds set on validation for 75%, 50% and 25% coverage, then frozen for the test.",
  "Volatility regimes from terciles of trailing 21-day realized volatility, with cut-points from training data only, and an illustrative long-or-T-bills decision rule with costs.",
  "Moving-block bootstrap intervals (20-day blocks, 2,000 resamples), 15 unit tests and 44 independent metric checks."
 ],
 "stats": [
  [
   "0.2480",
   "test Brier, frequency baseline (logistic 0.2490)"
  ],
  [
   "0.033 to 0.055",
   "logistic ECE after Platt recalibration"
  ],
  [
   "59% to 54%",
   "share of up weeks, validation to test"
  ]
 ],
 "story": {
  "problem": "Are ML probabilities for weekly ETF returns reliable enough to act on, and when should a model abstain?",
  "method": "Compare calibrated and uncalibrated models against a constant historical-frequency baseline on a frozen test period, with bootstrap confidence intervals for every difference.",
  "result": "Neither model beat the baseline on Brier score. Recalibration made test calibration worse, because Platt scaling learned the validation period's 59% up-week rate and the test rate was 54%. Abstention raised accuracy only by keeping assets that rise more often, and reliability did not change measurably across volatility regimes.",
  "limitation": "Overlapping 5-day labels leave about 237 independent weeks per asset, there is one test period with no walk-forward refitting, and the same validation set was used for selection, calibration and thresholds. The XGBoost decision result changes across platforms (see the report).",
  "next": "Walk-forward refitting with rolling recalibration windows, and calibration methods that adapt to shifts in the base rate."
 },
 "tables": [
  {
   "title": "Test-period prediction metrics",
   "head": [
    "Model",
    "Version",
    "Accuracy",
    "Brier",
    "Log loss",
    "ECE"
   ],
   "rows": [
    [
     "frequency",
     "raw",
     "0.538",
     "0.2480",
     "0.6892",
     "0.031"
    ],
    [
     "logistic",
     "raw",
     "0.536",
     "0.2490",
     "0.6911",
     "0.033"
    ],
    [
     "logistic",
     "Platt",
     "0.538",
     "0.2511",
     "0.6956",
     "0.055"
    ],
    [
     "xgboost",
     "raw",
     "0.540",
     "0.2492",
     "0.6917",
     "0.036"
    ],
    [
     "xgboost",
     "Platt",
     "0.538",
     "0.2514",
     "0.6960",
     "0.052"
    ]
   ],
   "note": "95% bootstrap intervals for raw-model Brier minus frequency Brier include zero for both models."
  }
 ],
 "images": [
  {
   "src": "assets/research/uncertainty/fig1_calibration_curves.png",
   "caption": "Reliability diagrams and predicted-probability distributions on the test period."
  },
  {
   "src": "assets/research/uncertainty/fig2_risk_coverage.png",
   "caption": "Risk-coverage curves: error of retained predictions as coverage falls."
  },
  {
   "src": "assets/research/uncertainty/fig4_decision_strategy.png",
   "caption": "Illustrative long-or-T-bills rule (not a trading strategy)."
  }
 ],
 "caveat": "A negative result: the models show no out-of-sample skill over a constant baseline in this setting.",
 "links": [
  [
   "Research report",
   "https://github.com/pragna5236/uncertainty-aware-ml-finance/blob/main/research_report.md"
  ],
  [
   "run_experiment.py",
   "https://github.com/pragna5236/uncertainty-aware-ml-finance/blob/main/run_experiment.py"
  ],
  [
   "src/ (models, calibration, uncertainty)",
   "https://github.com/pragna5236/uncertainty-aware-ml-finance/tree/main/src"
  ],
  [
   "results/",
   "https://github.com/pragna5236/uncertainty-aware-ml-finance/tree/main/results"
  ],
  [
   "README",
   "https://github.com/pragna5236/uncertainty-aware-ml-finance/blob/main/README.md"
  ]
 ]
}
];

// Live market widgets (TradingView). Change symbols freely: "Label", "EXCHANGE:TICKER".
const MARKETS = {
  chart: [["S&P 500","FOREXCOM:SPXUSD"],["Nasdaq 100","FOREXCOM:NSXUSD"],["Dow 30","FOREXCOM:DJI"],["Russell 2000","FOREXCOM:US2000"]],
  ticker: [["S&P 500","FOREXCOM:SPXUSD"],["Nasdaq 100","FOREXCOM:NSXUSD"],["Dow 30","FOREXCOM:DJI"],["VIX","TVC:VIX"],
           ["Apple","NASDAQ:AAPL"],["Microsoft","NASDAQ:MSFT"],["NVIDIA","NASDAQ:NVDA"],["JPMorgan","NYSE:JPM"],["Goldman Sachs","NYSE:GS"]]
};

// Live quotes (Finnhub free plan: US stocks and ETFs, 60 REST calls per minute, WebSocket for up to 50 symbols, personal use).
// Get a free key at https://finnhub.io and paste it into apiKey. The key is visible to anyone who views the site and free keys are
// rate-limited, so treat it as public. With no key the site falls back to the TradingView widgets.
const LIVE = {
  provider: "finnhub", apiKey: "dc694g9r01qodsd3mi8gdc694g9r01qodsd3mi90", pollSeconds: 20,
  symbols: [["S&P 500 ETF", "SPY"], ["Nasdaq 100 ETF", "QQQ"], ["Dow ETF", "DIA"], ["Russell 2000 ETF", "IWM"], ["Apple", "AAPL"], ["Microsoft", "MSFT"], ["NVIDIA", "NVDA"], ["JPMorgan", "JPM"]]
};

const NOTES = [
 {
  "id": "linear-algebra",
  "title": "Linear Algebra: Quick Tips",
  "summary": "Eigenvalues, PSD covariance, Cholesky, SVD/PCA, least squares and conditioning for quant work.",
  "file": "notes/linear-algebra.md"
 },
 {
  "id": "probability",
  "title": "Probability: Quick Tips",
  "summary": "Bayes, expectation tricks, key distributions, limit theorems and classic interview results.",
  "file": "notes/probability.md"
 },
 {
  "id": "stochastic-processes",
  "title": "Stochastic Processes: Quick Tips",
  "summary": "Random walks, Markov chains, martingales, Poisson processes and mean reversion.",
  "file": "notes/stochastic-processes.md"
 },
 {
  "id": "stochastic-calculus",
  "title": "Stochastic Calculus for Finance: Quick Review",
  "summary": "Brownian motion, Itô calculus, SDEs, Girsanov and Black-Scholes in one page.",
  "file": "notes/stochastic-calculus.md"
 },
 {
  "id": "finance-quick-terms",
  "title": "Finance Quick Terms",
  "summary": "Glossary of returns, risk, portfolio, trading, derivatives, fixed income and backtesting terms.",
  "file": "notes/finance-quick-terms.md"
 }
];

// star: true highlights a book. Edit freely.
const REFERENCES = [
  { title: "A Practical Guide to Quantitative Finance Interviews (the Green Book)", author: "Xinfeng Zhou", star: true,
    note: "Probability, brainteasers, stochastic calculus, derivatives and coding questions for quant interviews." },
  { title: "Stochastic Calculus for Finance II: Continuous-Time Models", author: "Steven Shreve", note: "Rigorous treatment of Itô calculus and Black-Scholes." },
  { title: "Options, Futures, and Other Derivatives", author: "John Hull", note: "Standard derivatives reference." },
  { title: "Stochastic Differential Equations", author: "Bernt Oksendal", note: "SDE theory and applications." },
  { title: "Monte Carlo Methods in Financial Engineering", author: "Paul Glasserman", note: "Simulation, variance reduction and Greeks." },
  { title: "The Elements of Statistical Learning", author: "Hastie, Tibshirani, Friedman", note: "Statistical learning theory and methods." }
];

// Replace names, institutions, years and topics with your own transcript.
const COURSES = [
  { area: "Machine Learning", items: [
    { name: "Machine Learning", inst: "NIT Warangal", year: "2023" },
    { name: "Data Science", inst: "NIT Warangal", year: "2023"} ] },
  { area: "Mathematics", items: [
    { name: "Linear Algebra", inst: "NIT Warangal", year: "2021" },
    { name: "Probability Theory", inst: "NIT Warangal", year: "2021"},
    { name: "Discrete Mathematics", inst: "NIT Warangal", year: "2022" } ] }
];
