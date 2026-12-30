import type { Id } from "@/algorithms";
export const problems: Record<Id, [string, number, string]> = {
  linear: [
    "A model predicts 3, 4 and 8 minutes. Actual times are 2, 6 and 8. What is the mean squared error?",
    5 / 3,
    "Square 1, −2 and 0, then divide the sum by three.",
  ],
  descent: [
    "A quadratic has curvature 8. What positive rate makes a nonzero displacement alternate signs without shrinking?",
    0.25,
    "Set the multiplier 1 − 8α equal to −1.",
  ],
  logistic: [
    "The model gives positive odds of 3 to 2. What probability should you compare with the threshold?",
    0.6,
    "Three of the five parts favor the positive class.",
  ],
  kmeans: [
    "A cluster contains (1,0), (3,0) and (5,0). What is its inertia after moving to the mean?",
    8,
    "The center is (3,0). Square and add the three distances.",
  ],
  knn: [
    "Sorted by nearest first, the labels are 0, 1, 0, 1, 1. What is the positive score at k = 3?",
    1 / 3,
    "Count the positives in the first three entries and divide by three.",
  ],
  tree: [
    "A node contains three positives and one negative. What is its Gini impurity?",
    0.375,
    "Use 2p(1 − p) with p = 3/4.",
  ],
  polynomial: [
    "At x = 2, the lab uses u = x/4. For weights 4, −2 and intercept 1, what is 1 + 4u − 2u²?",
    2.5,
    "Use 0.5 for u and 0.25 for its square.",
  ],
  ridge: [
    "The centered feature variance is 3 and the feature–target covariance is 6. Find the slope at λ = 1 using mean loss.",
    1.5,
    "Divide covariance by variance plus penalty strength.",
  ],
  lasso: [
    "After the smooth step a weight is −0.35. With α = 0.1 and λ = 2, what is the thresholded value?",
    -0.15,
    "Move 0.2 toward zero, preserving the sign unless you reach zero.",
  ],
  pca: [
    "The covariance eigenvalues are 9 and 3. What fraction of total variance survives one component?",
    0.75,
    "Divide the larger eigenvalue by their sum.",
  ],
  dbscan: [
    "On a line at 0, 1, 2 and 7, use radius 1 and minimum count 3. How many points are core?",
    1,
    "Count each point itself. Only the point at 1 reaches three observations.",
  ],
  bayes: [
    "The positive prior is 0.25. Evidence is six times as likely under the positive class. What is the posterior probability?",
    2 / 3,
    "Multiply prior odds 1/3 by 6. Convert posterior odds of 2 to a probability.",
  ],
};
