# Probability: Quick Tips for Quant Interviews and Finance

Fast tools and standard results, in the spirit of interview preparation.

## 1. Basics

- Inclusion-exclusion: $P(A\cup B)=P(A)+P(B)-P(A\cap B)$.
- "At least one" problems: compute $1-P(\text{none})$.
- Independence: $P(A\cap B)=P(A)P(B)$. Pairwise independence does not imply mutual independence.

## 2. Conditioning and Bayes

$$P(A\mid B)=\frac{P(A\cap B)}{P(B)},\qquad P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}.$$

Total probability: $P(B)=\sum_i P(B\mid A_i)P(A_i)$ over a partition $\{A_i\}$.

**Worked example.** A test is positive for 99% of sick people and for 1% of healthy people; 0.1% of people are sick. Then

$$P(\text{sick}\mid +)=\frac{0.99\cdot0.001}{0.99\cdot0.001+0.01\cdot0.999}\approx 0.09.$$

Base rates matter. Two classics: in Monty Hall, switching wins with probability $2/3$; given that a two-child family has at least one boy, $P(\text{both boys})=1/3$.

## 3. Expectation tools

- **Linearity** holds with no independence needed: $\mathbb E[X+Y]=\mathbb E[X]+\mathbb E[Y]$.
- **Indicator trick:** write a count as a sum of indicators. Expected fixed points of a random permutation of $n$ items: $n\cdot\tfrac1n=1$.
- **Tower property:** $\mathbb E[\mathbb E[X\mid\mathcal G]]=\mathbb E[X]$.
- For $X\ge0$: $\mathbb E[X]=\int_0^\infty P(X>t)\,dt$.
- **First-step analysis:** condition on the first move and solve the resulting equation. Expected flips to the first head: $2$. Expected flips to see HH: $6$. To see HT: $4$.

## 4. Variance and covariance

$$\operatorname{Var}(X)=\mathbb E[X^2]-(\mathbb E X)^2,\qquad \operatorname{Var}(aX+bY)=a^2\operatorname{Var}X+b^2\operatorname{Var}Y+2ab\operatorname{Cov}(X,Y).$$

Independent implies uncorrelated, but not the reverse (take $X$ symmetric about $0$ and $Y=X^2$). For $n$ i.i.d. variables with variance $\sigma^2$, the sample mean has variance $\sigma^2/n$.

## 5. Distributions at a glance

| Distribution | Mean | Variance | Note |
|---|---|---|---|
| Bernoulli($p$) | $p$ | $p(1-p)$ | one trial |
| Binomial($n,p$) | $np$ | $np(1-p)$ | count of successes |
| Geometric($p$) | $1/p$ | $(1-p)/p^2$ | trials to first success |
| Poisson($\lambda$) | $\lambda$ | $\lambda$ | rare events, counts |
| Uniform($a,b$) | $(a+b)/2$ | $(b-a)^2/12$ | |
| Exponential($\lambda$) | $1/\lambda$ | $1/\lambda^2$ | memoryless |
| Normal($\mu,\sigma^2$) | $\mu$ | $\sigma^2$ | |
| Lognormal ($e^X$, $X\sim N(\mu,\sigma^2)$) | $e^{\mu+\sigma^2/2}$ | $(e^{\sigma^2}-1)e^{2\mu+\sigma^2}$ | prices in Black-Scholes |
| Chi-square($k$) | $k$ | $2k$ | sum of $k$ squared standard normals |

## 6. Normal facts

- Linear combinations of jointly normal variables are normal; **jointly normal and uncorrelated implies independent**.
- Quantiles: $\Phi^{-1}(0.95)\approx1.645$, $\Phi^{-1}(0.975)\approx1.96$, $\Phi^{-1}(0.99)\approx2.326$.
- For a bivariate normal pair:

$$\mathbb E[Y\mid X]=\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(X-\mu_X),\qquad \operatorname{Var}(Y\mid X)=\sigma_Y^2(1-\rho^2).$$

- $\mathbb E[e^{X}]=e^{\mu+\sigma^2/2}$ for $X\sim N(\mu,\sigma^2)$.
- **Jensen:** for convex $f$, $f(\mathbb E X)\le\mathbb E f(X)$. This is why the mean of a lognormal exceeds $e^{\mu}$.

## 7. Limit theorems

- **LLN:** $\bar X_n\to\mu$.
- **CLT:** $\sqrt n(\bar X_n-\mu)/\sigma\to N(0,1)$, so the standard error is $\sigma/\sqrt n$. Monte Carlo error therefore shrinks like $1/\sqrt n$.
- The CLT needs a finite variance; fat-tailed returns converge slowly.
- Quick Sharpe significance: an annualised Sharpe ratio $SR$ measured over $T$ years has t-statistic about $SR\sqrt T$.

## 8. Standard results worth memorising

- Maximum of $n$ i.i.d. Uniform(0,1): expected value $\tfrac{n}{n+1}$; minimum: $\tfrac1{n+1}$.
- Fair die: mean $3.5$, variance $35/12$. Expected rolls to see all six faces: $6H_6=14.7$.
- Coupon collector: $nH_n\approx n\ln n$ draws for $n$ coupons.
- Birthday problem: 23 people give a better-than-even chance of a shared birthday.
- Gambler's ruin, fair game, start at $i$, target $N$: $P(\text{reach }N)=i/N$. Biased game with $q=1-p$: $\dfrac{1-(q/p)^i}{1-(q/p)^N}$.
- Simple symmetric random walk after $n$ steps: mean $0$, variance $n$.

## 9. How to approach a problem

1. Define events and random variables explicitly before computing.
2. Look for symmetry, indicators, or a recursion before brute force.
3. Check limiting cases ($p\to0$, $p\to1$, $n=1$).
4. Verify by simulation:

```python
import numpy as np
rng = np.random.default_rng(0)
flips = rng.integers(0, 2, size=(200_000, 40))
# estimate expected flips until HH, etc.
```
