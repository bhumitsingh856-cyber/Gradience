# Logistic regression

For two inputs, z = w₁x + w₂y + b. The positive-class probability is p = 1/(1 + exp(−z)). The boundary for threshold t is z = log(t/(1−t)) when 0 < t < 1. With the default threshold 0.5, the boundary is z = 0.

## Worked example

At x = 2, y = 1, w = (1, −1) and b = 0, the score is 1 and p is approximately 0.731. At threshold 0.8 this observation is classified as 0. The underlying score stays unchanged.

## Learning

Differentiating the average negative Bernoulli log likelihood gives the average of (p−class) times each feature. The intercept has a feature value of one. A perfectly separable sample can drive unregularized weights to grow without a finite optimum.