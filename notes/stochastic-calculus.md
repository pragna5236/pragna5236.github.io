# Stochastic Calculus for Finance: Quick Review

A compact reference for the continuous-time tools behind derivatives pricing. Notation: $W_t$ is a standard Brownian motion, $r$ the risk-free rate, $\sigma$ volatility.

## 1. Foundations

A **filtration** $(\mathcal F_t)$ is the information available at time $t$. A process $X_t$ is **adapted** if $X_t$ is $\mathcal F_t$-measurable. $M_t$ is a **martingale** if

$$\mathbb E[M_t \mid \mathcal F_s] = M_s \quad (s \le t).$$

Conditional expectation rules used constantly: the tower property $\mathbb E[\mathbb E[X\mid\mathcal G]\mid\mathcal H]=\mathbb E[X\mid\mathcal H]$ for $\mathcal H\subset\mathcal G$, and "taking out what is known" $\mathbb E[YX\mid\mathcal G]=Y\,\mathbb E[X\mid\mathcal G]$ when $Y$ is $\mathcal G$-measurable.

## 2. Brownian motion

$W$ is a Brownian motion if $W_0=0$, increments are independent, $W_t-W_s\sim N(0,t-s)$, and paths are continuous.

- Martingales: $W_t$, $\;W_t^2-t$, $\;\exp(\sigma W_t-\tfrac12\sigma^2 t)$.
- Paths are continuous but nowhere differentiable, with infinite total variation.
- **Quadratic variation** $[W]_t=t$, which gives the Itô multiplication table:

$$dW\,dW = dt,\qquad dW\,dt = 0,\qquad dt\,dt = 0.$$

- For correlated Brownian motions, $dW^1\,dW^2=\rho\,dt$.
- **Reflection principle:** $\mathbb P\big(\max_{s\le t}W_s\ge a\big)=2\,\mathbb P(W_t\ge a)$ for $a>0$.

## 3. The Itô integral

For adapted $H$ with $\mathbb E\int_0^T H_t^2\,dt<\infty$,

$$\int_0^T H_t\,dW_t=\lim_{n\to\infty}\sum_i H_{t_i}\,(W_{t_{i+1}}-W_{t_i}),$$

using the **left endpoint** (this is what makes it a martingale). Key properties:

| Property | Statement |
|---|---|
| Martingale | $\int_0^t H\,dW$ is a martingale, with mean $0$ |
| Itô isometry | $\mathbb E\big[(\int_0^T H\,dW)^2\big]=\mathbb E\int_0^T H_t^2\,dt$ |
| Quadratic variation | $\big[\int H\,dW\big]_t=\int_0^t H_s^2\,ds$ |

Example: $\int_0^t W_s\,dW_s=\tfrac12 W_t^2-\tfrac12 t$. The extra $-\tfrac12 t$ is the Itô correction that ordinary calculus does not have.

## 4. Itô's lemma

For $dX_t=\mu_t\,dt+\sigma_t\,dW_t$ and $f\in C^{1,2}$,

$$df(t,X_t)=\Big(f_t+\mu f_x+\tfrac12\sigma^2 f_{xx}\Big)dt+\sigma f_x\,dW_t.$$

Product rule: $d(XY)=X\,dY+Y\,dX+dX\,dY$.

**Example (log of GBM).** For $dS=\mu S\,dt+\sigma S\,dW$, apply the lemma to $\ln S$:

$$d\ln S=\Big(\mu-\tfrac12\sigma^2\Big)dt+\sigma\,dW.$$

## 5. Key SDEs

**Geometric Brownian motion (GBM).** $dS=\mu S\,dt+\sigma S\,dW$ has solution

$$S_t=S_0\exp\Big(\big(\mu-\tfrac12\sigma^2\big)t+\sigma W_t\Big),\qquad \mathbb E[S_t]=S_0e^{\mu t}.$$

**Ornstein-Uhlenbeck (mean reversion).** $dX=\theta(\mu-X)\,dt+\sigma\,dW$ gives

$$X_t=\mu+(X_0-\mu)e^{-\theta t}+\sigma\int_0^t e^{-\theta(t-s)}dW_s,$$

with mean $\mu+(X_0-\mu)e^{-\theta t}$ and variance $\frac{\sigma^2}{2\theta}\big(1-e^{-2\theta t}\big)$. Used for spreads (pairs trading) and the Vasicek short rate.

**CIR.** $dr=\kappa(\theta-r)\,dt+\sigma\sqrt r\,dW$ stays positive when $2\kappa\theta\ge\sigma^2$ (Feller condition).

## 6. Simulating SDEs

With $\Delta t$ the step and $Z\sim N(0,1)$:

- **Euler-Maruyama:** $X_{n+1}=X_n+\mu\,\Delta t+\sigma\sqrt{\Delta t}\,Z$ (strong order $0.5$, weak order $1$).
- **Milstein:** adds $\tfrac12\sigma\sigma'\big(\Delta W^2-\Delta t\big)$ (strong order $1$).
- For GBM prefer the **exact** update $S_{t+\Delta t}=S_t\exp\big((\mu-\tfrac12\sigma^2)\Delta t+\sigma\sqrt{\Delta t}\,Z\big)$.

## 7. Change of measure (Girsanov)

Let $\theta_t$ satisfy Novikov's condition $\mathbb E\exp\big(\tfrac12\int_0^T\theta_t^2\,dt\big)<\infty$ and define

$$Z_T=\exp\Big(-\int_0^T\theta_t\,dW_t-\tfrac12\int_0^T\theta_t^2\,dt\Big),\qquad \frac{d\mathbb Q}{d\mathbb P}=Z_T.$$

Then $\tilde W_t=W_t+\int_0^t\theta_s\,ds$ is a $\mathbb Q$-Brownian motion. Choosing the market price of risk $\theta=(\mu-r)/\sigma$ turns the stock dynamics into

$$dS=rS\,dt+\sigma S\,d\tilde W.$$

Takeaways: the **drift changes** under $\mathbb Q$, the **volatility does not**, and discounted asset prices are $\mathbb Q$-martingales. Price under $\mathbb Q$; forecast and measure risk under $\mathbb P$.

## 8. Black-Scholes

A delta-hedged portfolio is riskless, which yields the PDE

$$V_t+\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV=0,\qquad V(T,S)=\Phi(S).$$

By **Feynman-Kac**, equivalently

$$V(t,S)=e^{-r(T-t)}\,\mathbb E^{\mathbb Q}\big[\Phi(S_T)\mid S_t=S\big].$$

For a European call with strike $K$ and maturity $T$ (no dividends):

$$C=S\,N(d_1)-Ke^{-rT}N(d_2),\qquad d_{1,2}=\frac{\ln(S/K)+(r\pm\tfrac12\sigma^2)T}{\sigma\sqrt T}.$$

Put-call parity: $C-P=S-Ke^{-rT}$.

| Greek | Call value |
|---|---|
| Delta | $N(d_1)$ |
| Gamma | $\dfrac{\varphi(d_1)}{S\sigma\sqrt T}$ |
| Vega | $S\,\varphi(d_1)\sqrt T$ |
| Theta | $-\dfrac{S\varphi(d_1)\sigma}{2\sqrt T}-rKe^{-rT}N(d_2)$ |
| Rho | $KTe^{-rT}N(d_2)$ |

Consistency check from the PDE: $\Theta+\tfrac12\sigma^2S^2\Gamma+rS\Delta=rV$.

## 9. Identities worth memorising

- $\mathbb E[e^{\sigma W_t}]=e^{\sigma^2t/2}$ and $\mathbb E[W_sW_t]=\min(s,t)$.
- $\mathbb E[W_t^4]=3t^2$.
- $\operatorname{Var}\!\Big(\int_0^T W_t\,dt\Big)=\dfrac{T^3}{3}$, since $\int_0^T W_t\,dt=\int_0^T (T-s)\,dW_s$.
- Exit problem: for $W$ started at $0$, $\mathbb P(\text{hit } b \text{ before } -a)=\dfrac{a}{a+b}$ and the expected exit time is $ab$.
- First hitting time $\tau_a$ of level $a>0$: $\mathbb P(\tau_a\le t)=2\,\mathbb P(W_t\ge a)$, yet $\mathbb E[\tau_a]=\infty$.

## 10. Common pitfalls

1. Forgetting the $-\tfrac12\sigma^2$ Itô correction when taking logs of GBM.
2. Evaluating integrands at the right endpoint (that is not the Itô integral).
3. Mixing measures: the real-world drift $\mu$ never appears in the price of a derivative.
4. Applying Girsanov without checking Novikov (or an equivalent integrability condition).
5. Treating Euler discretisation error as negligible for coarse steps; check convergence.

## References

- S. Shreve, *Stochastic Calculus for Finance II: Continuous-Time Models*.
- B. Oksendal, *Stochastic Differential Equations*.
- P. Glasserman, *Monte Carlo Methods in Financial Engineering*.
- I. Karatzas and S. Shreve, *Brownian Motion and Stochastic Calculus*.
