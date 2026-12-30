# Simple linear regression

Predict a continuous response with ŷ = wx + b. At x = 0, the prediction equals the intercept. An extra unit of x changes the prediction by w. Association does not imply causation.

## Gradients and updates

Let e = ŷ − y. MSE is the sample average of e². By the chain rule each weight derivative contributes 2ex/n, each intercept derivative contributes 2e/n. Subtract α times both summed derivatives simultaneously. For rows (1,2) and (2,4), starting from zeros, the gradients are −10 and −6. At α = 0.1 the new parameters are 1 and 0.6.

## Diagnostics

If the loss oscillates or rises, compare the step size to the data scale. For the design matrix X including an intercept, the Hessian is 2XᵀX/n. Use a positive step smaller than 2 divided by its largest eigenvalue. A constant feature gives a singular problem. Setting w = 0 and b = mean(y) is one valid solution.