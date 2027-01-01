"use client";
import { useState } from "react";
import {
  BookOpen,
  Code2,
  ExternalLink,
  FileText,
  FlaskConical,
  Play,
  X,
} from "lucide-react";
import { reading } from "@/content/reading";
import { course } from "@/content/fundamentals/course";

const further = [
  "https://xgboost.readthedocs.io/en/stable/tutorials/model.html",
  "https://lightgbm.readthedocs.io/en/latest/Features.html",
  "https://catboost.ai/docs/en/concepts/algorithm-main-stages_cat-to-numberic",
  "https://scikit-learn.org/stable/modules/ensemble.html",
  "https://scikit-learn.org/stable/auto_examples/ensemble/plot_ensemble_oob.html",
  "https://scikit-learn.org/stable/auto_examples/ensemble/plot_stack_predictors.html",
  "https://scikit-learn.org/stable/auto_examples/ensemble/plot_adaboost_twoclass.html",
  "https://scikit-learn.org/stable/modules/outlier_detection.html",
  "https://scikit-learn.org/stable/modules/feature_selection.html",
  "https://scikit-learn.org/stable/modules/permutation_importance.html",
  "https://scikit-learn.org/stable/modules/clustering.html",
  "https://scikit-learn.org/stable/modules/svm.html",
  "https://arxiv.org/abs/1706.09516",
  "https://arxiv.org/abs/1603.02754",
  "https://lightgbm.readthedocs.io/en/latest/Parameters-Tuning.html",
  "https://www.statlearning.com/online-courses",
  "https://imbalanced-learn.org/stable/common_pitfalls.html",
  "https://mlflow.org/docs/latest/ml/model-registry/",
  "https://scikit-learn.org/stable/modules/grid_search.html",
  "https://scikit-learn.org/stable/modules/linear_model.html",
];
const captions = [
  "Derive XGBoost’s regularized split gain",
  "Explore histogram bins and best-first growth",
  "Follow the ordered category calculations",
  "Compare training and prediction rules across ensembles",
  "Plot out-of-bag error versus tree count",
  "Build a stack with out-of-fold forecasts",
  "Explore AdaBoost decision regions",
  "Compare anomaly scores on different data shapes",
  "Choose between filters and model-based selection",
  "Measure importance with repeated permutations",
  "Compare clustering assumptions",
  "Inspect kernel and margin choices",
  "Read the CatBoost authors’ analysis of target leakage",
  "Read the XGBoost paper on efficient tree building",
  "Tune leaf count and depth together",
  "Study the statistical learning lectures",
  "Avoid leakage when resampling classes",
  "Trace an MLflow model through version changes",
  "Choose a search budget and scoring method",
  "Compare robust and penalized regressions",
];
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

const creators: Record<string, string> = {
  "arxiv.org": "arXiv",
  "catboost.ai": "CatBoost",
  "xgboost.readthedocs.io": "XGBoost",
  "lightgbm.readthedocs.io": "LightGBM",
  "www.statlearning.com": "Statistical Learning",
  "imbalanced-learn.org": "imbalanced-learn",
  "mlflow.org": "MLflow",
  "developers.google.com": "Google",
  "www.3blue1brown.com": "3Blue1Brown",
  "scikit-learn.org": "scikit-learn",
};
const advancedTitles = [
  "Introduction to boosted trees",
  "LightGBM features",
  "Transforming categorical features",
  "Ensemble methods",
  "OOB errors for Random Forests",
  "Combine predictors using stacking",
  "Two-class AdaBoost",
  "Novelty and outlier detection",
  "Feature selection",
  "Permutation feature importance",
  "Clustering",
  "Support vector machines",
  "CatBoost · unbiased boosting with categorical features",
  "XGBoost · a scalable tree boosting system",
  "LightGBM parameter tuning",
  "An Introduction to Statistical Learning",
  "Common pitfalls in resampling",
  "Model Registry",
  "Tuning hyperparameters",
  "Linear models",
];
const guideTitles = [
  "Gradient descent",
  "Thresholds and the confusion matrix",
  "Overfitting",
  "Model selection and evaluation",
  "Supervised learning",
  "Unsupervised learning",
  "Common pitfalls and recommended practices",
  "Gradient descent",
  "Linear regression programming exercise",
  "Preprocessing data",
  "Classifier comparison",
  "Dot products and duality",
];
function entry(url: string, why: string, title: string) {
  const host = new URL(url).hostname;
  return [
    url.includes("1706.09516")
      ? "Prokhorenkova et al."
      : url.includes("1603.02754")
        ? "Chen & Guestrin"
        : creators[host] || host,
    host === "arxiv.org"
      ? "Paper"
      : url.includes("example")
        ? "Tutorial"
        : "Guide",
    title,
    why,
    url,
  ];
}
function ml(id: string) {
  const ref = course.find((l) => l.id === id)?.ref ?? -1;
  const guide = (n: number) => entry(resources[n], names[n], guideTitles[n]);
  const advanced = (n: number) =>
    entry(further[n], captions[n], advancedTitles[n]);
  if (["tree", "forest"].includes(id)) return [reading.ML, advanced(3)];
  if (["math", "features"].includes(id)) return [guide(11), guide(9)];
  if (id === "production") return [guide(6), advanced(17)];
  if (id === "explain") return [advanced(9), guide(6)];
  if (id === "tune") return [guide(3), advanced(18)];
  if (id === "imbalance") return [guide(1), advanced(16)];
  if (id === "paradigms") return [guide(4), guide(5)];
  if (id === "knn" || id === "bayes") return [guide(10), guide(4)];
  if (ref >= 0 || id === "ensemble") {
    const items = [advanced(ref < 0 ? 3 : ref)];
    if (
      [
        "bagging",
        "oob",
        "forest-lab",
        "extra-trees",
        "bootstrap",
        "ensemble",
        "diversity",
      ].includes(id)
    )
      items.unshift(reading.ML);
    const extra = (
      {
        0: 13,
        1: 14,
        2: 12,
        3: id === "blending" || id === "stacking" ? 5 : 4,
        4: 3,
        5: 3,
        6: 3,
      } as Record<number, number>
    )[ref];
    items.push(
      extra !== undefined
        ? advanced(extra)
        : [
              "cost",
              "nested",
              "select-features",
              "permutation",
              "drift",
            ].includes(id)
          ? guide(6)
          : ref === 10
            ? guide(5)
            : ref === 11
              ? guide(10)
              : ref === 7
                ? guide(5)
                : guide(9),
    );
    return items;
  }
  if (["metrics", "imbalance", "knn", "logistic", "tree", "bayes"].includes(id))
    return [guide(1), guide(10), guide(4)];
  if (["reduce", "kmeans", "dbscan", "pca", "math"].includes(id))
    return [guide(11), guide(5), guide(9)];
  if (["production", "features", "clean", "explore"].includes(id))
    return [guide(9), guide(6), guide(8)];
  if (
    [
      "fit",
      "validation",
      "regularize",
      "tune",
      "ridge",
      "lasso",
      "polynomial",
    ].includes(id)
  )
    return [guide(2), guide(3), guide(6)];
  return [reading.GD, guide(0), guide(8)];
}

function ResourceTypeIcon({ type }: { type: string }) {
  if (type === "Video" || type === "Playlist") return <Play size={16} />;
  if (type === "Paper") return <FileText size={16} />;
  if (type === "Interactive lab") return <FlaskConical size={16} />;
  if (type === "Tutorial" || type === "Reference" || type === "Recipe")
    return <Code2 size={16} />;
  return <BookOpen size={16} />;
}

export function Resources({ id, topics }: { id: string; topics?: string[] }) {
  const [video, watch] = useState("");
  const items = topics ? topics.map((k) => reading[k]) : ml(id);

  return (
    <section className="further" id="references">
      <div>
        <span className="eyebrow">Curated Resources</span>
        <h3 style={{ marginTop: "4px" }}>Further learning &amp; references</h3>
      </div>
      <div className="resourceGrid">
        {items.map(([author, type, title, why, url], i) => {
          const media =
            ["Video", "Playlist"].includes(type) &&
            /^https:\/\/(www\.)?youtube\.com\//.test(url)
              ? new URL(url).searchParams
              : null;
          const videoId = media?.get("v"),
            playlist = media?.get("list");
          const embed = videoId
            ? encodeURIComponent(videoId)
            : playlist
              ? "videoseries"
              : "";
          return (
            <div className="resourceCard" key={url}>
              <div className="resourceCardHead">
                <div className="resourceIcon">
                  <ResourceTypeIcon type={type} />
                </div>
                <div className="grow">
                  <span className="metaPill">
                    {i === 0 ? "Recommended" : "Deepen"} · {type}
                  </span>
                </div>
              </div>
              <a href={url} target="_blank" rel="noreferrer">
                {title} <ExternalLink size={13} style={{ display: "inline" }} />
              </a>
              <small style={{ marginTop: "-6px" }}>{author}</small>
              {why !== title && <p>{why}</p>}
              {embed && (
                <div
                  className="stack"
                  style={{ gap: "8px", marginTop: "auto" }}
                >
                  <button
                    type="button"
                    className="btn outlineBtn"
                    aria-expanded={video === url}
                    onClick={() => watch(video === url ? "" : url)}
                  >
                    {video === url ? (
                      <>
                        <X size={15} /> Close video
                      </>
                    ) : (
                      <>
                        <Play size={15} /> Watch here
                      </>
                    )}
                  </button>
                  {video === url && (
                    <iframe
                      title={title}
                      loading="lazy"
                      allowFullScreen
                      src={`https://www.youtube-nocookie.com/embed/${embed}${playlist ? "?list=" + encodeURIComponent(playlist) : ""}`}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
