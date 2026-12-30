const resources = [
  "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent",
  "https://developers.google.com/machine-learning/crash-course/classification/thresholding",
  "https://developers.google.com/machine-learning/crash-course/overfitting/overfitting",
  "https://scikit-learn.org/stable/model_selection.html",
  "https://scikit-learn.org/stable/supervised_learning.html",
  "https://scikit-learn.org/stable/unsupervised_learning.html",
  "https://scikit-learn.org/stable/common_pitfalls.html",
  "https://www.3blue1brown.com/lessons/gradient-descent",
  "https://developers.google.com/machine-learning/crash-course/linear-regression/programming-exercise",
  "https://scikit-learn.org/stable/modules/preprocessing.html",
  "https://scikit-learn.org/stable/auto_examples/classification/plot_classifier_comparison.html",
  "https://www.3blue1brown.com/lessons/dot-products",
];
const names = [
  "Follow a worked downhill update",
  "Move a threshold and count mistakes",
  "See why training error can mislead",
  "Choose validation and scoring methods",
  "Compare supervised estimators and their assumptions",
  "Explore clustering and projection methods",
  "Check a workflow for leakage",
  "Watch the geometric intuition for gradients",
  "Practice fitting a regression model in Python",
  "Find the right transformation for a column",
  "Run a decision boundary comparison",
  "Watch how dot products measure alignment",
];
export function Resources({ id }: { id: string }) {
  const links = [
    "metrics",
    "imbalance",
    "knn",
    "logistic",
    "tree",
    "bayes",
    "ensemble",
  ].includes(id)
    ? [1, 10, 4]
    : ["reduce", "kmeans", "dbscan", "pca", "math"].includes(id)
      ? [11, 5, 9]
      : ["production", "features", "clean", "explore"].includes(id)
        ? [9, 6, 8]
        : [
              "fit",
              "validation",
              "regularize",
              "tune",
              "ridge",
              "lasso",
              "polynomial",
            ].includes(id)
          ? [2, 3, 6, 8]
          : [0, 7, 8, 4];
  return (
    <section className="further">
      <h3>Further learning</h3>
      {links.map((i) => (
        <a key={i} href={resources[i]} target="_blank" rel="noreferrer">
          {names[i]} ↗ <small>{new URL(resources[i]).hostname}</small>
        </a>
      ))}
    </section>
  );
}
