# Principal component analysis

Subtract each feature mean. Let C be the mean outer product of the centered observations. The variance along a unit vector u is uᵀCu. Maximizing subject to uᵀu = 1 gives Cu = λu by Lagrange multipliers. Select a unit eigenvector of the largest eigenvalue. Its sign is arbitrary.

For points (1,1) and (−1,−1), the covariance matrix is all ones. Its eigenvalues are 2 and 0. Projection onto (1,1)/√2 preserves all variance. Identical observations have zero total variance and no uniquely preferred axis.