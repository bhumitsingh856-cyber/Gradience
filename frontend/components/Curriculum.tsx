"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Home,
  Brain,
  Network,
  FlaskConical,
  Sparkles,
  GraduationCap,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  FolderKanban,
  BookOpen,
  Layers,
  Route,
  ExternalLink,
} from "lucide-react";
import { registry, type Id } from "@/algorithms";
import { course, tracks } from "@/content/fundamentals/course";
import { deep, groups as deepTracks } from "@/content/deep/path";
import { reading } from "@/content/reading";
import { useLocal } from "@/lib/local";
import { ProgressRing } from "@/components/ui";

const labs: Record<string, string[]> = {
  "Supervised learning": [
    "linear",
    "polynomial",
    "ridge",
    "lasso",
    "logistic",
    "knn",
    "tree",
    "bayes",
  ],
  "Unsupervised learning": ["kmeans", "dbscan", "pca"],
  "Model evaluation and optimization": ["descent"],
};

const modulePurposes: Record<string, string> = {
  "ML fundamentals":
    "Data types, dot products, exploratory diagnostics, and problem framing.",
  "Data preprocessing and feature engineering":
    "Scaling, imputation, encoding, selection, and dimensionality reduction.",
  "Supervised learning":
    "Regression, classification, bias-variance tradeoff, regularization, and kernels.",
  "Unsupervised learning":
    "Hierarchical linkage rules and isolation-based anomaly detection.",
  "Ensemble learning":
    "Bootstrap sampling, Random Forests, AdaBoost, XGBoost, LightGBM, CatBoost, and stacking.",
  "Model evaluation and optimization":
    "Cross-validation, leakage prevention, ROC/PR metrics, imbalance, and nested tuning.",
  "Applied machine learning":
    "Permutation importance, calibration, drift monitoring, and rollback pipelines.",
  "Mathematical foundations":
    "Tensors, broadcasting, matrix multiplication, partials, chain rule, and autograd.",
  "Core deep learning concepts":
    "Perceptrons, dense layers, configurable MLPs, and universal approximation.",
  "Neural network fundamentals":
    "Forward passes, computational graphs, backpropagation, and gradient flow.",
  "Activation and loss functions":
    "Sigmoid, ReLU/GELU/SiLU, softmax, MSE/Huber, cross-entropy, KL, and focal loss.",
  Optimization:
    "SGD, momentum, Nesterov, AdaGrad, RMSprop, Adam, AdamW, schedules, and saddle geometry.",
  "Training, regularization and normalization":
    "Xavier/He initialization, early stopping, dropout, Batch/LayerNorm, and skip paths.",
  "Convolutional neural networks":
    "Kernels, stride/padding, LeNet-5, AlexNet, VGG, Inception, ResNet, DenseNet, MobileNet, EfficientNet.",
  "Recurrent and sequence models":
    "RNNs, stacked recurrence, BPTT, LSTM, GRU, bidirectional models, and seq2seq.",
  "Attention and Transformers":
    "Tokenization, embeddings, QKV, multi-head attention, masking, Transformer, BERT, GPT, and ViT.",
  "Transfer learning and pretrained models":
    "Data augmentation and backbone freezing vs. fine-tuning.",
  "Autoencoders and generative models":
    "Bottlenecks, denoising AE, VAEs, GANs, and forward/reverse diffusion.",
  "Practical PyTorch and applied deep learning":
    "Devices, DataLoaders, nn.Module, debugging, AMP, checkpoints, and end-to-end training.",
};

function ModuleThumb({ index, dl }: { index: number; dl: boolean }) {
  const kind = dl ? index % 6 : index % 5;
  return (
    <div className="moduleThumb" aria-hidden="true">
      <svg viewBox="0 0 120 64" width="120" height="64">
        {kind === 0 && (
          <>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={16 + c * 22}
                  y={10 + r * 15}
                  width="18"
                  height="12"
                  rx="2.5"
                  fill={(r + c) % 2 ? "var(--tint)" : "var(--layer)"}
                  stroke={(r + c) % 3 === 0 ? "var(--cyan)" : "var(--accent)"}
                  strokeWidth="1"
                />
              )),
            )}
          </>
        )}
        {kind === 1 && (
          <>
            {[
              [22, 18],
              [22, 46],
              [60, 14],
              [60, 32],
              [60, 50],
              [98, 32],
            ].map(([x1, y1], i) =>
              i < 2 ? (
                [14, 32, 50].map((y2) => (
                  <line
                    key={`${i}-${y2}`}
                    x1={x1}
                    y1={y1}
                    x2={60}
                    y2={y2}
                    stroke="var(--rule)"
                    strokeWidth="1.2"
                  />
                ))
              ) : i < 5 ? (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={98}
                  y2={32}
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                />
              ) : null,
            )}
            {[
              [22, 18, "var(--cyan)"],
              [22, 46, "var(--cyan)"],
              [60, 14, "var(--accent)"],
              [60, 32, "var(--accent)"],
              [60, 50, "var(--accent)"],
              [98, 32, "var(--amber)"],
            ].map(([cx, cy, fill], i) => (
              <circle
                key={i}
                cx={cx as number}
                cy={cy as number}
                r="5.5"
                fill="var(--panel)"
                stroke={fill as string}
                strokeWidth="2"
              />
            ))}
          </>
        )}
        {kind === 2 && (
          <>
            <path
              d="M10 48 Q 38 10, 62 34 T 110 18"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
            />
            <path
              d="M10 54 Q 44 42, 68 22 T 110 38"
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
            <circle cx="62" cy="34" r="4.5" fill="var(--amber)" />
          </>
        )}
        {kind === 3 && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <polygon
                key={i}
                points={`${18 + i * 18},${16 + i * 2} ${42 + i * 18},${10 + i * 2} ${42 + i * 18},${48 - i} ${18 + i * 18},${54 - i}`}
                fill={i < 2 ? "var(--accent)" : "var(--cyan)"}
                fillOpacity="0.45"
                stroke={i < 2 ? "var(--accent)" : "var(--cyan)"}
                strokeWidth="1.2"
              />
            ))}
          </>
        )}
        {kind === 4 && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={12 + i * 26}
                y={22}
                width="18"
                height="20"
                rx="4"
                fill="var(--layer)"
                stroke={i === 2 ? "var(--amber)" : "var(--cyan)"}
                strokeWidth="1.5"
              />
            ))}
            <path
              d="M30 32 H38 M56 32 H64 M82 32 H90"
              stroke="var(--accent)"
              strokeWidth="2"
            />
          </>
        )}
        {kind === 5 && (
          <>
            <path
              d="M14 50 C 40 50, 44 14, 106 14"
              fill="none"
              stroke="var(--green)"
              strokeWidth="2.2"
            />
            {[
              [24, 34],
              [38, 22],
              [48, 38],
              [78, 44],
              [94, 28],
            ].map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="3.5"
                fill={i < 3 ? "var(--amber)" : "var(--cyan)"}
              />
            ))}
          </>
        )}
      </svg>
    </div>
  );
}

const trackProjects = {
  dl: [
    {
      title: "Demand Forecaster with PyTorch",
      desc: "Build a Dataset, DataLoader, nn.Module, and training loop with early stopping on synthetic demand.",
      href: "/deep/project",
      tag: "PyTorch · Regression",
    },
    {
      title: "Image Stripe Classifier (CNN)",
      desc: "Train convolutional filters from scratch and inspect learned edge kernels and held-out accuracy.",
      href: "/deep/edge",
      tag: "PyTorch · Computer Vision",
    },
    {
      title: "LeNet-5 Digit Recognition Walkthrough",
      desc: "Trace historical C1–S2–C3–S4–C5–F6 shapes and train a modernized MNIST-style classifier.",
      href: "/deep/lenet",
      tag: "Architecture · MNIST",
    },
  ],
  ml: [
    {
      title: "Four-Estimator Benchmark",
      desc: "Compare Ridge, Decision Tree, Random Forest, and Gradient Boosting on identical held-out days.",
      href: "/course/selection",
      tag: "Ensembles · Benchmark",
    },
    {
      title: "Custom CSV Model Comparison",
      desc: "Import your own CSV in Dataset Studio and compare two models side-by-side on identical splits.",
      href: "/datasets",
      tag: "Browser Lab · End-to-End",
    },
    {
      title: "Fast Convergence Challenge",
      desc: "Tune learning rate α on linear regression to eliminate 99% of the loss gap in 20 steps or fewer.",
      href: "/learn/linear#Practice",
      tag: "Optimization · Interactive",
    },
  ],
};

const trackResources = {
  dl: [
    "Foundations",
    "Neurons",
    "Gradients",
    "CNN",
    "Attention",
    "Paper",
    "Transformer",
    "Torch",
  ],
  ml: ["GD", "ML"],
};

type ModuleGroup = {
  title: string;
  level: string;
  lessons: {
    id: string;
    title: string;
    chapter: string;
    goal: string;
    native?: boolean;
  }[];
};

export function Curriculum({
  only,
  dl = false,
}: {
  only?: string;
  dl?: boolean;
}) {
  const base = dl ? "/deep/" : "/course/";
  const paths: ModuleGroup[] = dl ? deepTracks : tracks;
  const done = useLocal(dl ? "deep" : "course")
    .split(",")
    .filter(Boolean);
  const anchors = dl
    ? [0, 1, 9, 2, 3, 10, 4, 5, 6, 11, 7, 8]
    : [0, 1, 2, 4, 5, 3, 6];
  const groups = paths.filter((g) => !only || g.title === only);
  const path = groups.flatMap((g) => g.lessons.map((l) => l.id));
  const count = path.filter((id) => done.includes(id)).length;
  const nextLesson =
    groups.flatMap((g) => g.lessons).find((l) => !done.includes(l.id)) ||
    groups[0]?.lessons[0];

  const [tab, setTab] = useState<
    "journey" | "modules" | "projects" | "resources"
  >("journey");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((g) => [g.title, !only])),
  );

  const toggleModule = (title: string) =>
    setCollapsed((c) => ({ ...c, [title]: !c[title] }));

  return (
    <div className={only ? "stack" : "trackView stack"} style={{ gap: "22px" }}>
      {!only && (
        <nav aria-label="Study navigation" className="studyNav">
          {(
            [
              ["Home", "/", Home],
              ["Machine Learning", "/roadmap", Network],
              ["Deep Learning", "/deep", Brain],
              ["Playgrounds", "/playground", FlaskConical],
              ["Projects", "/projects", FolderKanban],
              ["AI Tutor", "/tutor", Sparkles],
              ["My Learning", "/dashboard", GraduationCap],
            ] as const
          ).map(([title, url, Icon]) => (
            <Link
              key={url}
              href={url}
              aria-current={
                url === (dl ? "/deep" : "/roadmap") ? "page" : undefined
              }
            >
              <Icon size={18} />
              {title}
            </Link>
          ))}
        </nav>
      )}
      {!only && (
        <div className="courseHero">
          <div className="courseHeroMain">
            <div className="eyebrow">
              {dl
                ? "Learning Track 02 · Deep Learning"
                : "Learning Track 01 · Machine Learning"}
            </div>
            <h1>{dl ? "Deep Learning" : "Machine Learning"}</h1>
            <p>
              {dl
                ? "Start with basic Python and algebra. Trace signals from tensors and backpropagation through CNNs, LSTMs, Transformers, generative models, and practical PyTorch."
                : "Start with basic algebra. Master supervised learning, preprocessing, ensembles, unsupervised clustering, and rigorous model evaluation."}
            </p>
            <div className="row flex-wrap mt-4">
              {nextLesson && (
                <Link className="btn primary" href={base + nextLesson.id}>
                  {count > 0
                    ? "Continue Learning"
                    : `Start · ${nextLesson.title}`}{" "}
                  <ArrowRight size={16} />
                </Link>
              )}
              <Link
                className="btn outlineBtn"
                href={dl ? "/deep/mlp" : "/playground"}
              >
                {dl ? "Network Playground" : "ML Playground"}
              </Link>
              <Link
                className="link"
                href={dl ? "/roadmap" : "/deep"}
                style={{ marginLeft: "6px" }}
              >
                Switch to {dl ? "Machine Learning" : "Deep Learning"} →
              </Link>
            </div>
          </div>
          <div className="stack" style={{ alignItems: "center", gap: "8px" }}>
            <ProgressRing
              value={count}
              max={path.length}
              size={92}
              stroke={7}
              label={`${count} of ${path.length} practiced`}
            />
            <code style={{ fontSize: "12px", color: "var(--muted)" }}>
              {count} of {path.length} practiced
            </code>
          </div>
        </div>
      )}

      {only && (
        <div
          className="box row"
          style={{
            padding: "18px 22px",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="eyebrow">Path progress</div>
            <h2 style={{ marginTop: "4px" }}>{only}</h2>
          </div>
          <div className="row">
            <code>
              {count} of {path.length} practiced
            </code>
            <ProgressRing
              value={count}
              max={path.length}
              size={62}
              stroke={5}
            />
          </div>
        </div>
      )}

      {!only && (
        <div className="courseTabs" role="tablist" aria-label="Course views">
          {[
            ["journey", "Course Journey", Route],
            ["modules", "Modules", Layers],
            ["projects", "Projects", FolderKanban],
            ["resources", "Resources", BookOpen],
          ].map(([key, label, Icon]) => {
            const TabIcon = Icon as typeof Route;
            return (
              <button
                key={key as string}
                role="tab"
                type="button"
                aria-selected={tab === key}
                className="row"
                style={{ gap: "7px" }}
                onClick={() =>
                  setTab(
                    key as "journey" | "modules" | "projects" | "resources",
                  )
                }
              >
                <TabIcon size={15} />
                {label as string}
              </button>
            );
          })}
        </div>
      )}

      {tab === "journey" && (
        <section className="courseList journey" aria-label="Course journey">
          {groups.map((g, j) => {
            const modDone = g.lessons.filter((l) => done.includes(l.id)).length;
            const isComplete = modDone === g.lessons.length;
            const isOpen = !collapsed[g.title];
            return (
              <section
                key={g.title}
                className="journeyModule"
                id={"track-" + anchors[j]}
              >
                <button
                  type="button"
                  className="journeyModuleHeader"
                  aria-expanded={isOpen}
                  onClick={() => toggleModule(g.title)}
                >
                  <span className="moduleNum" data-done={isComplete}>
                    {isComplete ? (
                      <Check size={17} />
                    ) : (
                      String(j + 1).padStart(2, "0")
                    )}
                  </span>
                  <div>
                    <div className="row" style={{ gap: "8px" }}>
                      <h3 style={{ margin: 0 }}>{g.title}</h3>
                      {isOpen ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: "13.5px" }}>
                      {modulePurposes[g.title] || g.lessons[0]?.goal}
                    </p>
                    <div className="moduleMeta">
                      <span
                        className={`metaPill ${
                          g.level === "Beginner"
                            ? "green"
                            : g.level === "Intermediate"
                              ? "cyan"
                              : "violet"
                        }`}
                      >
                        {g.level}
                      </span>
                      <span className="metaPill">
                        {g.lessons.length} lessons
                      </span>
                      {j > 0 && (
                        <span className="metaPill">
                          Prerequisite · {groups[j - 1].title}
                        </span>
                      )}
                    </div>
                  </div>
                  <ModuleThumb index={j} dl={dl} />
                  <span className="moduleProgressPill" data-done={isComplete}>
                    {isComplete ? <Check size={13} /> : <CircleDot size={13} />}
                    {modDone} / {g.lessons.length}
                  </span>
                </button>

                {isOpen && (
                  <div className="moduleLessons">
                    {g.title === "Ensemble learning" && !only && (
                      <Link
                        href="/ensembles"
                        className="lessonRow"
                        style={{ borderColor: "var(--accent)" }}
                      >
                        <span className="lessonStatus">↗</span>
                        <div>
                          <strong>Open dedicated Ensemble Learning path</strong>
                          <p>
                            Focused 16-lesson sequence from bootstrap to
                            stacking
                          </p>
                        </div>
                        <ArrowRight size={16} />
                      </Link>
                    )}

                    {!dl && labs[g.title] && (
                      <div className="row flex-wrap" style={{ gap: "8px" }}>
                        <small className="eyebrow">Algorithm labs:</small>
                        {labs[g.title].map((id) => (
                          <Link
                            key={id}
                            prefetch={false}
                            href={"/learn/" + id}
                            className="chip"
                          >
                            {registry[id as Id][0]}
                          </Link>
                        ))}
                      </div>
                    )}

                    {g.lessons.map((l, i) => {
                      const practiced = done.includes(l.id);
                      const showChapter =
                        l.chapter !== g.lessons[i - 1]?.chapter;
                      return (
                        <div
                          key={l.id}
                          className="stack"
                          style={{ gap: "8px" }}
                        >
                          {showChapter && (
                            <div
                              className="eyebrow"
                              style={{ marginTop: i > 0 ? "8px" : "0" }}
                            >
                              {l.chapter}
                            </div>
                          )}
                          <Link
                            prefetch={false}
                            href={base + l.id}
                            className="lessonRow"
                          >
                            <span
                              className="lessonStatus"
                              data-done={practiced}
                              aria-label={practiced ? "Practiced" : undefined}
                            >
                              {practiced ? <Check size={14} /> : i + 1}
                            </span>
                            <div>
                              <strong>{l.title}</strong>
                              <p>{l.goal}</p>
                            </div>
                            <span className="metaPill">
                              {dl
                                ? "PyTorch"
                                : l.native
                                  ? "Local Python"
                                  : "Interactive"}{" "}
                              →
                            </span>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </section>
      )}

      {tab === "modules" && (
        <div className="cards">
          {groups.map((g, j) => {
            const modDone = g.lessons.filter((l) => done.includes(l.id)).length;
            const first = g.lessons[0];
            return (
              <Link key={g.title} href={base + first.id} className="card">
                <div className="cardTop">
                  <span className="serial">
                    Module {String(j + 1).padStart(2, "0")}
                  </span>
                  <span className="level">{g.level}</span>
                </div>
                <ModuleThumb index={j} dl={dl} />
                <div>
                  <h3>{g.title}</h3>
                  <p>{modulePurposes[g.title]}</p>
                </div>
                <div
                  className="row"
                  style={{ justifyContent: "space-between", marginTop: "auto" }}
                >
                  <span className="metaPill">
                    {modDone} / {g.lessons.length} practiced
                  </span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {tab === "projects" && (
        <div className="cards">
          {(dl ? trackProjects.dl : trackProjects.ml).map((p) => (
            <Link key={p.title} href={p.href} className="card">
              <div className="cardTop">
                <span className="serial">{p.tag}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              <span className="link" style={{ marginTop: "auto" }}>
                Open project <ArrowRight size={15} />
              </span>
            </Link>
          ))}
          <Link href="/projects" className="card">
            <div className="cardTop">
              <span className="serial">All Capstones</span>
            </div>
            <h3>View all Guided Projects</h3>
            <p>
              Browse objectives, datasets, and evaluation criteria across both
              tracks.
            </p>
            <span className="link" style={{ marginTop: "auto" }}>
              Projects Hub <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      )}

      {tab === "resources" && (
        <div className="cards">
          {(dl ? trackResources.dl : trackResources.ml).map((key) => {
            const [author, type, title, why, url] = reading[key];
            return (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="card"
              >
                <div className="cardTop">
                  <span className="serial">{author}</span>
                  <span className="level">{type}</span>
                </div>
                <h3>{title}</h3>
                <p>{why}</p>
                <span className="link" style={{ marginTop: "auto" }}>
                  Open resource <ExternalLink size={14} />
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
