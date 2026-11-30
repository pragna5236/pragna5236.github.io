# Stochastic Processes: Quick Tips

Discrete-time and counting processes that sit underneath continuous-time finance. For Brownian motion, Itô calculus and Black-Scholes, see the **Stochastic Calculus for Finance** note.

## 1. Vocabulary

- A **process** $(X_t)$ is a family of random variables indexed by time. A **filtration** $(\mathcal F_t)$ records the information available at time $t$.
- **Markov property:** the future depends on the past only through the present, $P(X_{t+1}\mid\mathcal F_t)=P(X_{t+1}\mid X_t)$.
- **Stationary:** statistical behaviour does not change when time shifts. Prices are typically non-stationary; returns are closer to stationary.
- **Martingale:** $\mathbb E[M_{t+1}\mid\mathcal F_t]=M_t$ (a fair game). **Submartingale:** $\ge$. **Supermartingale:** $\le$.

## 2. Random walks

For $S_n=X_1+\dots+X_n$ with i.i.d. steps $\pm1$ of equal probability: $\mathbb E[S_n]=0$, $\operatorname{Var}(S_n)=n$, so the typical size is $\sqrt n$. The symmetric walk is recurrent in 1D and 2D and transient in 3D and higher. Rescaled, it converges to Brownian motion.

## 3. Markov chains

A chain with transition matrix $P$ (rows sum to $1$) satisfies Chapman-Kolmogorov: the $n$-step matrix is $P^n$.

- **Stationary distribution:** $\pi P=\pi$ with $\sum\pi_i=1$.
- **Convergence:** an irreducible, aperiodic finite chain converges to a unique $\pi$ from any start.
- **First-step equations** give hitting probabilities and expected hitting times.

**Two-state chain** with $P=\begin{pmatrix}1-a&a\\ b&1-b\end{pmatrix}$ has

$$\pi=\Big(\frac{b}{a+b},\ \frac{a}{a+b}\Big).$$

**Absorbing chains.** Write $P=\begin{pmatrix}Q&R\\0&I\end{pmatrix}$ with transient block $Q$. The fundamental matrix is $N=(I-Q)^{-1}$; expected steps to absorption are $N\mathbf 1$, and absorption probabilities are $B=NR$.

## 4. Martingales and optional stopping

Examples: a symmetric random walk $S_n$; $S_n^2-n$; $\exp(\theta S_n)/\cosh(\theta)^n$; and, in continuous time, $W_t$, $W_t^2-t$ and $e^{\sigma W_t-\sigma^2t/2}$.

**Optional stopping theorem.** If $\tau$ is a stopping time and the stopped martingale is suitably bounded (for example $\tau$ bounded, or $M$ bounded up to $\tau$), then $\mathbb E[M_\tau]=\mathbb E[M_0]$.

**Gambler's ruin by martingale.** For the symmetric walk started at $0$ with barriers $-a$ and $b$:

- $S_n$ is a martingale, so $b\,P(\text{hit }b)-a\,(1-P(\text{hit }b))=0$, giving $P(\text{hit }b)=\dfrac{a}{a+b}$.
- $S_n^2-n$ is a martingale, giving $\mathbb E[\tau]=ab$.

**Wald's identity:** $\mathbb E[S_\tau]=\mathbb E[\tau]\,\mathbb E[X_1]$ when $\mathbb E[\tau]<\infty$.

## 5. Poisson process

A counting process $N_t$ with rate $\lambda$ has independent, stationary increments and $N_t\sim\text{Poisson}(\lambda t)$.

- Inter-arrival times are i.i.d. Exponential($\lambda$); the $n$-th arrival time is Gamma($n,\lambda$).
- **Superposition:** independent Poisson processes with rates $\lambda_1,\lambda_2$ merge into rate $\lambda_1+\lambda_2$.
- **Thinning:** keeping each event with probability $p$ gives a Poisson process with rate $p\lambda$.
- Given $N_t=n$, the arrival times are distributed as $n$ i.i.d. Uniform$(0,t)$ values (sorted).
- **Compound Poisson** $S_t=\sum_{i=1}^{N_t}Y_i$: $\mathbb E[S_t]=\lambda t\,\mathbb E[Y]$ and $\operatorname{Var}(S_t)=\lambda t\,\mathbb E[Y^2]$.

Finance uses: jumps in asset prices (Merton), order arrivals in a limit order book, and default times with intensity $\lambda$.

## 6. Continuous-time Markov chains

Described by a generator matrix $Q$ with rows summing to $0$. The chain holds in state $i$ for an exponential time with rate $-q_{ii}$, then jumps. Transition probabilities satisfy $P(t)=e^{tQ}$ and the stationary law solves $\pi Q=0$. Credit-rating migration models use this structure.

## 7. Mean reversion

The discrete AR(1) process $X_{t+1}=\phi X_t+\varepsilon_t$ is stationary iff $|\phi|<1$, with

$$\operatorname{Var}(X)=\frac{\sigma_\varepsilon^2}{1-\phi^2},\qquad \operatorname{Corr}(X_t,X_{t+k})=\phi^k.$$

The **half-life** of a shock is $\ln(0.5)/\ln\phi$. Its continuous-time analogue is the Ornstein-Uhlenbeck process, with half-life $\ln2/\theta$. This is the standard model for a pairs-trading spread.

## 8. Stationarity, unit roots, cointegration

A random walk has a **unit root** ($\phi=1$) and is not stationary; test with the Augmented Dickey-Fuller test. Model returns (or differences), not prices, unless two non-stationary series are **cointegrated**, meaning a linear combination is stationary (Engle-Granger, Johansen tests).

## 9. Interview checklist

- Expected steps for a symmetric walk to exit $(-a,b)$ is $ab$; probability of reaching $b$ first is $a/(a+b)$.
- Memorylessness: the exponential is the only continuous memoryless distribution, the geometric the only discrete one.
- To find the stationary distribution, solve $\pi P=\pi$ or use symmetry (a doubly-stochastic matrix has a uniform $\pi$).
- To prove something is a martingale, check integrability and compute $\mathbb E[M_{t+1}\mid\mathcal F_t]$.
- Always state conditions before applying optional stopping.
