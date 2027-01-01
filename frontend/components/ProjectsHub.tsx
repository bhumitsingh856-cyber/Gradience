"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Cpu, Database, Terminal } from "lucide-react";

const projects = [
  {
    id: "demand-forecaster",
    track: "Deep Learning · Practical PyTorch",
    runtime: "Local PyTorch (CPU)",
    level: "Intermediate",
    title: "Demand Forecaster with nn.Module & Early Stopping",
    objective:
      "Train a multi-layer regressor on synthetic seasonal demand using Dataset, DataLoader, AdamW, and validation-based checkpoint selection.",
    prerequisites: ["Tensors & shapes", "Backpropagation", "Fitting & curves"],
    dataset: "120 synthetic seasonal demand rows (train/validation split)",
    steps: [
      "Implement a custom Dataset returning standardized features and targets",
      "Define an nn.Module MLP with ReLU activations",
      "Compare training loss against held-out validation MAE per epoch",
      "Beat the constant mean baseline on unseen validation rows",
    ],
    href: "/deep/project",
  },
  {
    id: "image-stripes-cnn",
    track: "Deep Learning · Computer Vision",
    runtime: "Local PyTorch (CPU)",
    level: "Intermediate",
    title: "Image Stripe Edge Classifier (CNN)",
    objective:
      "Build and train two 3×3 convolutional filters from scratch to classify horizontal versus vertical image stripes and inspect learned weights.",
    prerequisites: ["Convolution & kernels", "Pooling", "LeNet-5"],
    dataset: "Synthetic 8×8 single-channel horizontal & vertical stripe grids",
    steps: [
      "Construct two 3×3 Conv2d kernels without padding",
      "Apply ReLU and global spatial pooling before a linear head",
      "Train with CrossEntropyLoss and verify 100% held-out separation",
      "Inspect filter weights to confirm edge orientation selectivity",
    ],
    href: "/deep/edge",
  },
  {
    id: "lenet-mnist",
    track: "Deep Learning · Architecture",
    runtime: "Browser CNN Explorer + Local PyTorch",
    level: "Beginner → Intermediate",
    title: "LeNet-5 Handwritten Digit Classifier",
    objective:
      "Trace tensor dimensions through C1→S2→C3→S4→C5→F6 and run a modernized LeNet-5 PyTorch model.",
    prerequisites: ["Convolution operation", "Stride & padding"],
    dataset: "32×32 grayscale digit tensors (MNIST-compatible pipeline)",
    steps: [
      "Test 3×3 filters on digit 3 interactively in the CNN Explorer",
      "Calculate output shapes for 32×32 vs 28×28 unpadded inputs",
      "Contrast historical sparse C3 & trainable subsampling with modern ReLU",
      "Run and verify batch logit shapes in PyTorch",
    ],
    href: "/deep/lenet",
  },
  {
    id: "ensemble-benchmark",
    track: "Machine Learning · Ensembles",
    runtime: "Browser Python (Pyodide)",
    level: "Intermediate",
    title: "Four-Estimator Time-Series Demand Benchmark",
    objective:
      "Benchmark Ridge, Decision Tree, Random Forest, and Gradient Boosting on identical held-out validation days using scikit-learn.",
    prerequisites: ["Bagging", "Random Forest", "Gradient Boosting"],
    dataset: "Shared 12-day promotion & demand dataset",
    steps: [
      "Split chronologically into training and held-out days",
      "Fit four scikit-learn estimators inside the browser worker",
      "Compare MAE and RMSE side-by-side",
      "Inspect which model generalizes best without overfitting noise",
    ],
    href: "/course/selection",
  },
  {
    id: "csv-model-comparison",
    track: "Machine Learning · Applied Studio",
    runtime: "Browser Studio (No code required)",
    level: "Beginner",
    title: "Bring-Your-Own CSV Model Comparison",
    objective:
      "Upload or generate tabular data, inspect distributions and scaling, and compare two ML models on identical 80/20 splits.",
    prerequisites: ["Explore a dataset", "Cross-validation & leakage"],
    dataset: "User CSV (up to 300 rows) or built-in Iris/Wine/Cancer presets",
    steps: [
      "Load or upload a dataset in Dataset Studio",
      "Inspect feature scales and class balance",
      "Send the exact rows to Model Comparison",
      "Evaluate ROC, confusion matrix, or R² differences",
    ],
    href: "/datasets",
  },
  {
    id: "linear-convergence-lab",
    track: "Machine Learning · Optimization",
    runtime: "Interactive Lab + Browser Python",
    level: "Beginner",
    title: "Gradient Descent Stability & Convergence Lab",
    objective:
      "Calculate the Hessian stability bound α < 2/λ_max and reduce linear regression MSE by 99% within 20 iterations.",
    prerequisites: ["Linear Regression", "Gradient Descent"],
    dataset: "28-row linear workspace observations",
    steps: [
      "Start from w = 0, b = 0 in the ML Playground",
      "Observe overshoot when α exceeds the Hessian bound",
      "Tune α near 0.12 to converge within 20 steps",
      "Verify numerical parity in From-Scratch Python & NumPy",
    ],
    href: "/learn/linear#Practice",
  },
];

export default function ProjectsHub() {
  return (
    <div className="stack" style={{ gap: "24px" }}>
      <div className="box" style={{ padding: "22px 24px" }}>
        <div className="row flex-wrap" style={{ justifyContent: "space-between", gap: "16px" }}>
          <div style={{ maxWidth: "680px" }}>
            <span className="eyebrow">Hands-on Capstones</span>
            <h2 style={{ marginTop: "6px", marginBottom: "8px" }}>
              Apply concepts to real code and model evaluations
            </h2>
            <p style={{ margin: 0 }}>
              Every project specifies prerequisites, dataset scope, and clear evaluation criteria. Browser Python projects execute inside an isolated Pyodide sandbox; PyTorch projects include complete scripts for local CPU/GPU execution.
            </p>
          </div>
          <div className="row flex-wrap">
            <span className="metaPill cyan">
              <Code2 size={13} /> Browser Pyodide Ready
            </span>
            <span className="metaPill violet">
              <Terminal size={13} /> Local PyTorch Scripts
            </span>
          </div>
        </div>
      </div>

      <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
        {projects.map((p) => (
          <div key={p.id} className="card" style={{ gap: "14px" }}>
            <div className="cardTop">
              <span className="serial">{p.track}</span>
              <span className="level">{p.level}</span>
            </div>

            <div>
              <h3 style={{ marginBottom: "6px" }}>{p.title}</h3>
              <p>{p.objective}</p>
            </div>

            <div className="row flex-wrap" style={{ gap: "6px" }}>
              <span className="metaPill cyan">
                <Cpu size={12} /> {p.runtime}
              </span>
              <span className="metaPill">
                <Database size={12} /> {p.dataset}
              </span>
            </div>

            <div className="stack" style={{ gap: "6px", paddingTop: "6px", borderTop: "1px solid var(--border)" }}>
              <small className="eyebrow" style={{ fontSize: "10.5px" }}>
                Implementation &amp; Evaluation Steps
              </small>
              {p.steps.map((step) => (
                <div key={step} className="row" style={{ alignItems: "flex-start", gap: "8px", fontSize: "13px", color: "var(--muted)" }}>
                  <CheckCircle2 size={14} style={{ color: "var(--green)", marginTop: "3px" }} />
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <div className="row" style={{ justifyContent: "space-between", marginTop: "auto", paddingTop: "8px" }}>
              <small style={{ color: "var(--muted)" }}>
                Prereq: {p.prerequisites.join(" · ")}
              </small>
              <Link href={p.href} className="btn primary" style={{ minHeight: "34px", padding: "0 14px" }}>
                Open project <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
