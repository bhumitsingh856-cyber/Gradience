export const registry = {
  linear: [
    "Linear Regression",
    "Regression",
    "Linear",
    "Fit a straight line by minimizing squared prediction errors.",
    "Beginner",
  ],
  logistic: [
    "Logistic Regression",
    "Classification",
    "Blobs",
    "Map a linear score to a probability with the sigmoid function.",
    "Beginner",
  ],
  kmeans: [
    "K-Means Clustering",
    "Clustering",
    "Clusters",
    "Discover groups by moving centroids toward their assigned points.",
    "Beginner",
  ],
  tree: [
    "Decision Tree",
    "Classification",
    "Moons",
    "Partition feature space with a sequence of yes or no questions.",
    "Intermediate",
  ],
  descent: [
    "Gradient Descent",
    "Optimization",
    "Linear",
    "Follow the negative gradient down a quadratic loss surface.",
    "Beginner",
  ],
  polynomial: [
    "Polynomial Regression",
    "Regression",
    "Polynomial",
    "Use powers of a feature to learn curvature.",
    "Intermediate",
  ],
  knn: [
    "K-Nearest Neighbors",
    "Classification",
    "Circles",
    "Predict a class from the votes of nearby observations.",
    "Beginner",
  ],
  ridge: [
    "Ridge Regression",
    "Regression",
    "Noisy",
    "Shrink the slope with a squared penalty.",
    "Intermediate",
  ],
  lasso: [
    "Lasso Regression",
    "Regression",
    "Noisy",
    "Soft-threshold the slope to learn a sparse model.",
    "Intermediate",
  ],
  pca: [
    "Principal Component Analysis",
    "Projection",
    "Linear",
    "Find the direction that retains the most variation.",
    "Intermediate",
  ],
  dbscan: [
    "DBSCAN",
    "Clustering",
    "Moons",
    "Find dense neighborhoods and label isolated points as noise.",
    "Advanced",
  ],
  bayes: [
    "Gaussian Naive Bayes",
    "Classification",
    "Blobs",
    "Combine independent class-conditional Gaussian densities.",
    "Intermediate",
  ],
} as const;
export type Id = keyof typeof registry;
export const ids = Object.keys(registry) as Id[];
export const iterative = (id: Id) =>
  !["knn", "tree", "dbscan", "pca", "bayes"].includes(id);
export const isClass = (id: Id) => registry[id][1] === "Classification";
export const isReg = (id: Id) =>
  ["Regression", "Optimization"].includes(registry[id][1]);
export const simple = (id: Id) => id === "linear" || id === "descent";
