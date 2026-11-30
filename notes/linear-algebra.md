# Linear Algebra: Quick Tips for Quant Finance

The linear algebra you actually use for portfolios, risk and regression. Notation: $w$ is a weight vector, $r$ a return vector, $\Sigma$ a covariance matrix.

## 1. Core objects

- Dot product $x^\top y=\sum_i x_iy_i$; norm $\|x\|=\sqrt{x^\top x}$; $x\perp y$ when $x^\top y=0$.
- Matrix product $(AB)_{ij}=\sum_k A_{ik}B_{kj}$. It is **not commutative**. Also $(AB)^\top=B^\top A^\top$ and $(AB)^{-1}=B^{-1}A^{-1}$.
- Finance dictionary: portfolio return $w^\top r$, portfolio variance $w^\top\Sigma w$, covariance of two portfolios $w_1^\top\Sigma w_2$.

## 2. Four ways to read $Ax$

1. A **combination of the columns** of $A$ with coefficients $x$ (best for understanding rank).
2. A list of **dot products** of the rows of $A$ with $x$.
3. A **linear map** that stretches and rotates space.
4. The left side of a **linear system** $Ax=b$.

## 3. Rank and invertibility

Rank is the number of independent columns. Rank-nullity: $\operatorname{rank}(A)+\dim\ker(A)=n$. For a square matrix these are equivalent: invertible, $\det A\neq0$, full rank, no zero eigenvalue, and $Ax=0$ only for $x=0$.

## 4. Determinant and trace

| Fact | Statement |
|---|---|
| Determinant | $\det A=\prod_i\lambda_i$ |
| Trace | $\operatorname{tr}A=\sum_i\lambda_i$ |
| Products | $\det(AB)=\det A\det B$, $\;\operatorname{tr}(AB)=\operatorname{tr}(BA)$ |
| Scaling | $\det(cA)=c^n\det A$ |

For a $2\times2$ matrix the eigenvalues solve $\lambda^2-\operatorname{tr}(A)\lambda+\det A=0$.

## 5. Eigenvalues and eigenvectors

$Av=\lambda v$. For a **symmetric** matrix the eigenvalues are real, the eigenvectors are orthogonal, and

$$A=Q\Lambda Q^\top,\qquad A^k=Q\Lambda^kQ^\top.$$

A Markov chain's stationary distribution is the left eigenvector of the transition matrix for eigenvalue $1$.

## 6. Covariance matrices are symmetric PSD

$\Sigma=\mathbb E[(X-\mu)(X-\mu)^\top]$ is symmetric and positive semidefinite because

$$w^\top\Sigma w=\operatorname{Var}(w^\top X)\ge 0.$$

- Positive definite $\iff$ all eigenvalues $>0$ $\iff$ a Cholesky factor exists.
- A sample covariance from $T$ observations of $n$ assets has rank at most $T-1$, so it is **singular when $T\le n$**.
- Correlation matrix: unit diagonal, entries in $[-1,1]$, still PSD.
- **Shrinkage** (Ledoit-Wolf) blends the sample matrix $S$ with a stable target: $\hat\Sigma=(1-\alpha)S+\alpha\mu I$. This lifts the smallest eigenvalues and improves conditioning.
- If an estimated matrix is slightly non-PSD, clip negative eigenvalues to a small positive number and rebuild it.

## 7. Cholesky and correlated normals

If $\Sigma=LL^\top$ and $Z\sim N(0,I)$, then $X=\mu+LZ$ has covariance $\Sigma$. For two assets with correlation $\rho$:

$$L=\begin{pmatrix}1&0\\ \rho&\sqrt{1-\rho^2}\end{pmatrix}.$$

This is how you simulate correlated asset paths in Monte Carlo.

## 8. SVD and PCA

Any matrix factors as $A=USV^\top$ with singular values $s_i=\sqrt{\lambda_i(A^\top A)}$. **PCA** is the eigendecomposition of the covariance matrix:

- principal components are the eigenvectors, variance explained is $\lambda_i/\sum_j\lambda_j$;
- for equity indices the first component is usually a "market" factor and dominates the spectrum;
- best rank-$k$ approximation (Eckart-Young): keep the $k$ largest singular values.

## 9. Least squares as a projection

The OLS solution solves $X^\top X\beta=X^\top y$, so $\hat\beta=(X^\top X)^{-1}X^\top y$. The fitted values are $Hy$ with $H=X(X^\top X)^{-1}X^\top$, a projection ($H^2=H$, eigenvalues $0$ or $1$), and the residual is orthogonal to every column of $X$. For one regressor, $\beta=\operatorname{Cov}(r_i,r_m)/\operatorname{Var}(r_m)$. Highly correlated regressors make $X^\top X$ ill-conditioned.

## 10. Conditioning and numerics

The condition number is $\kappa(A)=\sigma_{\max}/\sigma_{\min}$, which for a symmetric PD matrix equals $\lambda_{\max}/\lambda_{\min}$. As a rule of thumb you lose about $\log_{10}\kappa$ digits of accuracy when solving $Ax=b$.

- Use `np.linalg.solve(A, b)`, not `inv(A) @ b`.
- Use `eigh` for symmetric matrices and `cholesky` for PD ones.
- Prefer `lstsq` or QR over forming $X^\top X$ explicitly.

## 11. Minimum-variance portfolio in closed form

Minimising $w^\top\Sigma w$ subject to $\mathbf 1^\top w=1$ with a Lagrange multiplier gives

$$w^*=\frac{\Sigma^{-1}\mathbf 1}{\mathbf 1^\top\Sigma^{-1}\mathbf 1},\qquad \sigma^2_{\min}=\frac{1}{\mathbf 1^\top\Sigma^{-1}\mathbf 1}.$$

The mean-variance solution has the same shape with $\Sigma^{-1}\mu$ added. Because $\Sigma^{-1}$ amplifies noise in the small eigen-directions, a badly conditioned $\Sigma$ produces extreme weights. Long-only constraints remove the closed form and need a quadratic programme.

## 12. Matrix calculus essentials

$\nabla_x(a^\top x)=a$ and, for symmetric $A$, $\nabla_x(x^\top Ax)=2Ax$ with Hessian $2A$. So the quadratic is convex exactly when $A$ is PSD.

## 13. Interview checklist

- Rank-one $uv^\top$ has eigenvalues $v^\top u$ and zeros.
- Equicorrelation matrix $(1-\rho)I+\rho\mathbf 1\mathbf 1^\top$ has eigenvalue $1+(n-1)\rho$ once and $1-\rho$ with multiplicity $n-1$; it is PD iff $-\tfrac1{n-1}<\rho<1$.
- Orthogonal $Q$: $Q^\top Q=I$, preserves lengths, $\det Q=\pm1$.
- $\det(I+uv^\top)=1+v^\top u$.
- Sherman-Morrison: $(A+uv^\top)^{-1}=A^{-1}-\dfrac{A^{-1}uv^\top A^{-1}}{1+v^\top A^{-1}u}$.
- Symmetric matrix: eigenvalues real. Triangular matrix: eigenvalues are the diagonal.
