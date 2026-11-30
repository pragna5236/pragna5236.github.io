# Finance Quick Terms

A glossary of the vocabulary used in this portfolio and in quantitative finance interviews.

## 1. Returns and performance

| Term | Quick meaning |
|---|---|
| Simple return | $R_t=P_t/P_{t-1}-1$. Adds across assets in a portfolio. |
| Log return | $r_t=\ln(P_t/P_{t-1})$. Adds across time, so multi-period returns are sums. |
| Annualising | Daily mean $\times252$; daily volatility $\times\sqrt{252}$. |
| CAGR | Compound annual growth rate, $(V_T/V_0)^{1/T}-1$. |
| Volatility | Standard deviation of returns, usually annualised. |
| Sharpe ratio | $(\mu-r_f)/\sigma$: return per unit of total risk. |
| Sortino ratio | Like Sharpe but divides by downside deviation only. |
| Calmar ratio | CAGR divided by the magnitude of maximum drawdown. |
| Information ratio | Active return over a benchmark divided by tracking error. |
| Tracking error | Standard deviation of the difference to a benchmark. |
| Drawdown | Decline from a previous peak; **maximum drawdown** is the worst such fall. |
| Beta | $\operatorname{Cov}(r_i,r_m)/\operatorname{Var}(r_m)$: sensitivity to the market. |
| Alpha | Return not explained by market exposure. |
| CAPM | $\mathbb E[r_i]=r_f+\beta(\mathbb E[r_m]-r_f)$. |
| Skewness / kurtosis | Asymmetry and tail heaviness; equity returns are fat-tailed. |
| Basis point (bp) | $0.01\%$, so $100$ bp $=1\%$. |

## 2. Risk measures

| Term | Quick meaning |
|---|---|
| VaR (Value at Risk) | Loss level not exceeded with a given probability (for example 99%) over a horizon. |
| Expected shortfall (CVaR) | Average loss in the tail beyond VaR; coherent, unlike VaR. |
| Correlation | Standardised covariance in $[-1,1]$; rises toward $1$ in crises. |
| Diversification | Combining imperfectly correlated assets so portfolio risk is below the weighted average of asset risks. |
| Stress test | Revaluing a portfolio under a specified extreme scenario. |
| Backtesting VaR | Counting exceedances and testing them (Kupiec, Christoffersen). |

## 3. Portfolio construction

| Term | Quick meaning |
|---|---|
| Efficient frontier | Portfolios with the highest expected return for each level of risk. |
| Minimum-variance portfolio | The lowest-risk fully invested portfolio. |
| Mean-variance optimisation | Markowitz: maximise return for given variance (very sensitive to input errors). |
| Risk parity | Weights chosen so each asset contributes equally to portfolio risk. |
| Inverse volatility | Weight proportional to $1/\sigma_i$. |
| Black-Litterman | Blends market-equilibrium returns with investor views into posterior returns. |
| Shrinkage / Ledoit-Wolf | Pulls a noisy sample covariance toward a structured target to stabilise it. |
| Condition number | Ratio of largest to smallest eigenvalue; large values mean unstable inversion. |
| Long-only | No short positions allowed (weights $\ge0$). |
| Rebalancing | Resetting weights to target on a schedule or threshold. |
| Turnover | Total absolute weight change; drives transaction costs. |
| Volatility targeting | Scaling exposure so expected volatility matches a target. |
| Kelly criterion | Growth-optimal bet size; continuous version $f^*=\mu/\sigma^2$. |

## 4. Markets and trading

| Term | Quick meaning |
|---|---|
| Bid / ask / spread | Best buy price, best sell price, and their difference; mid is the average. |
| Market order | Execute now at the best available prices. |
| Limit order | Execute only at the stated price or better; may rest in the book. |
| IOC / FOK | Immediate-or-cancel / fill-or-kill order instructions. |
| Order book | Resting buy and sell orders by price level (depth). |
| Price-time priority | Better prices match first; ties go to the earliest order. |
| Maker / taker | Maker adds liquidity by resting; taker removes it by crossing. |
| Liquidity | Ease of trading size without moving the price. |
| Slippage / market impact | Gap between expected and achieved price; impact is the price move caused by your own trade. |
| VWAP / TWAP | Volume-weighted / time-weighted average price; common execution benchmarks. |
| Short selling | Selling a borrowed asset to profit from a fall. |
| Leverage / margin | Exposure above capital; margin is collateral posted against it. |
| Market making | Quoting both sides to earn the spread while managing inventory risk. |
| Arbitrage | Riskless profit from mispricing; "no arbitrage" underpins derivative pricing. |
| Adjusted close | Price adjusted for splits and dividends, needed for return calculations. |
| Index vs ETF | An index is a calculation and cannot be traded; an ETF is a tradable fund tracking it. |

## 5. Derivatives

| Term | Quick meaning |
|---|---|
| Forward / future | Agreement to trade an asset at a fixed price on a future date; futures are exchange-traded and margined daily. |
| Swap | Exchange of cash flows (for example fixed for floating interest). |
| Call / put | Right to buy / sell at the strike. |
| European / American | Exercise only at expiry / at any time up to expiry. |
| Moneyness | ITM, ATM, OTM: whether exercising now would pay, break even, or not. |
| Intrinsic / time value | Immediate exercise value; the remainder of the option price. |
| Put-call parity | $C-P=S-Ke^{-rT}$ for European options (no dividends). |
| Delta | Option price sensitivity to the underlying; hedge ratio. |
| Gamma | Rate of change of delta; high near expiry at the strike. |
| Vega / Theta / Rho | Sensitivity to volatility / time decay / interest rates. |
| Implied volatility | The volatility that makes a model price match the market price. |
| Volatility smile / skew | Implied volatility varying by strike; equity skew is higher for low strikes. |
| VIX | Index of expected 30-day S&P 500 volatility derived from option prices; not directly tradable. |
| Risk-neutral measure | Pricing measure where discounted assets are martingales. |
| Delta hedging | Holding $-\Delta$ units of the underlying to neutralise small price moves. |
| Straddle | Long a call and a put at the same strike: a bet on large moves. |
| Barrier / Asian option | Payoff depends on touching a level / on the average price. |

## 6. Fixed income

| Term | Quick meaning |
|---|---|
| Yield (YTM) | Single discount rate that equates a bond's price to its cash flows. |
| Zero-coupon bond | Pays only at maturity; price $e^{-yT}$ (continuous) or $(1+y)^{-T}$. |
| Yield curve | Yields plotted against maturity; inverted when short rates exceed long rates. |
| Duration | Price sensitivity to yields, $\Delta P/P\approx-D\,\Delta y$. |
| Convexity | Curvature correction to the duration approximation. |
| Credit spread | Extra yield over a risk-free bond to compensate for default risk. |
| Risk-free rate | Return on a safe asset, proxied by short Treasury bills or an overnight rate. |
| SHY / TLH / TLT | ETFs on 1 to 3-year, 10 to 20-year, and 20+ year US Treasuries, respectively. |

## 7. Backtesting and modelling

| Term | Quick meaning |
|---|---|
| In-sample / out-of-sample | Data used to fit versus data held back to test. |
| Walk-forward | Repeatedly train on the past, test on the next block, roll forward. |
| Look-ahead bias | Using information that was not available at decision time. |
| Survivorship bias | Testing only on assets that survived, which inflates results. |
| Overfitting / data snooping | Tuning until the backtest looks good; reusing a holdout leaks information. |
| Transaction costs | Fees, spread, and impact; a flat per-turnover cost is a simple approximation. |
| Benchmark | Reference strategy (for example S&P 500 buy-and-hold) on identical dates and costs. |
| Regime | A market state with different behaviour (low vs high volatility, rising vs falling rates). |
| Momentum / mean reversion | Trends continue versus deviations revert. |
| Alpha decay | Loss of a signal's edge over time or as it becomes crowded. |
| Monte Carlo | Estimating expectations by simulation; error shrinks as $1/\sqrt n$. |
| Variance reduction | Antithetic and control variates reduce Monte Carlo error at the same sample size. |
