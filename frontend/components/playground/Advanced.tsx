"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Margin from "@/content/fundamentals/margins.mdx";
import Forest from "@/content/fundamentals/forest.mdx";
import Boosting from "@/content/fundamentals/boosting.mdx";
import "katex/dist/katex.min.css";
import { Space, Dendrogram } from "../visualization/AdvancedPlots";
import { contours } from "d3-contour";
import { generate } from "@/algorithms";
import { num } from "@/lib/local";
import { Range } from "@/components/ui/Range";
import { Button } from "@/components/ui";
type Result = {
  trees?: { score: number; feature: number; sample: number[] }[];
  accuracy: number;
  grid: number[];
  support: number[];
  importance: number[];
};
export default function Advanced() {
  const [tab, set] = useState("Classifiers");
  return (
    <>
      <div className="tabs">
        {[
          "Classifiers",
          "Multiple regression",
          "3D PCA",
          "Hierarchical clustering",
        ].map((t) => (
          <button aria-pressed={tab === t} key={t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Classifiers" ? (
        <Classifiers />
      ) : tab === "Hierarchical clustering" ? (
        <Dendrogram />
      ) : (
        <Space key={tab} pca={tab === "3D PCA"} />
      )}
    </>
  );
}
function Classifiers() {
  const [model, choose] = useState("svm"),
    [kind, set] = useState("Moons"),
    [c, C] = useState(2),
    [gamma, G] = useState(0.5),
    [depth, D] = useState(3),
    [n, N] = useState(30),
    [kernel, K] = useState("rbf"),
    [result, show] = useState<Result>(),
    [err, say] = useState(""),
    [busy, wait] = useState(false);
  const data = generate(kind, 42, 100, 0.38),
    svm = model === "svm";
  useEffect(() => {
    show(undefined);
    say("");
  }, [model, kind, c, gamma, depth, n, kernel]);
  async function run() {
    wait(true);
    say("");
    try {
      const res = await api.post<Result>(
        "/fit",
        {
          model,
          rows: data.map((p) => [p.x, p.y, p.c]),
          c,
          gamma,
          kernel,
          depth,
          estimators: n,
        },
        { timeout: 20000 },
      );
      show(res.data);
    } catch {
      say("Training unavailable. Start the Python API and try again.");
    } finally {
      wait(false);
    }
  }
  const lines = result
    ? contours()
        .size([61, 61])
        .thresholds(svm ? [-1, 0, 1] : [0.5])(result.grid)
    : [];
  return (
    <>
      <p>
        Use the FastAPI service to train a scikit-learn classifier. Adjust the
        settings and retrain to compare the decision regions.
      </p>
      <div className="split">
        <div className="stack box">
          <svg
            viewBox="0 0 61 61"
            aria-label="Decision regions"
            role="img"
            style={{ background: "#1a2520" }}
          >
            {lines.map((m, i) => (
              <path
                key={i}
                d={m.coordinates
                  .flatMap((poly) =>
                    poly.map(
                      (ring) =>
                        "M" + ring.map((p) => p.join(",")).join("L") + "Z",
                    ),
                  )
                  .join("")}
                fill={m.value === 0 || !svm ? "#f5a52424" : "none"}
                stroke={m.value === 0 || !svm ? "#ffe1ad" : "#a4a69f"}
                strokeWidth=".16"
                strokeDasharray={svm && m.value !== 0 ? ".5 .5" : undefined}
                fillRule="evenodd"
              />
            ))}
            {data.map(({ x, y, c }, i) => (
              <circle
                key={i}
                cx={30.5 + x * 6}
                cy={30.5 + y * 6}
                r=".52"
                fill={c ? "#f5a524" : "#46b992"}
                stroke={result?.support.includes(i) ? "#ffe494" : "none"}
                strokeWidth=".18"
              />
            ))}
          </svg>
          {result && (
            <>
              <h3>Training accuracy · {num(result.accuracy * 100, 1)}%</h3>
              {result.trees?.length ? (
                <details>
                  <summary>Forest votes for observation 1</summary>
                  <p>
                    Each tree samples rows with replacement and considers one
                    randomly chosen feature at each split. Compare the count of
                    positive votes with the mean positive probability used by
                    the fitted forest.
                  </p>
                  <code>
                    Votes · {result.trees.filter((t) => t.score > 0.5).length}/
                    {result.trees.length}　Mean ·{" "}
                    {num(
                      result.trees.reduce((s, t) => s + t.score, 0) /
                        result.trees.length,
                    )}
                  </code>
                  <div style={{ overflow: "auto", maxHeight: 280 }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Tree</th>
                          <th>First split</th>
                          <th>P(1)</th>
                          <th>First 6 draws</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.trees.map((t, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td>{["x", "y"][t.feature] || "Leaf"}</td>
                            <td>{num(t.score)}</td>
                            <td>{t.sample.map((x) => x + 1).join(", ")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              ) : null}
              {svm ? (
                <p>
                  {result.support.length} support vectors are outlined in gold.
                  The dashed contours show decision scores −1 and +1. Samples
                  inside this band or across the boundary violate the margin.
                </p>
              ) : (
                <p>
                  Impurity importance · x {num(result.importance[0])}, y{" "}
                  {num(result.importance[1])}. These values measure weighted
                  reductions in impurity across the fitted trees.
                </p>
              )}
            </>
          )}
        </div>
        <fieldset disabled={busy} className="box stack">
          <select
            value={model}
            aria-label="Advanced model"
            onChange={(e) => choose(e.target.value)}
          >
            <option value="svm">Support Vector Machine</option>
            <option value="forest">Random Forest</option>
            <option value="boosting">Gradient Boosting</option>
          </select>
          <select
            value={kind}
            aria-label="Data"
            onChange={(e) => set(e.target.value)}
          >
            {["Moons", "Circles", "XOR", "Blobs", "Spirals"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          {svm ? (
            <>
              <select
                aria-label="Kernel"
                value={kernel}
                onChange={(e) => K(e.target.value)}
              >
                <option value="rbf">Radial basis</option>
                <option value="linear">Linear</option>
                <option value="poly">Polynomial</option>
              </select>
              <Range label="C" value={c} min={0.01} max={30} onChange={C} />
              {kernel !== "linear" && (
                <Range
                  label="Gamma"
                  value={gamma}
                  min={0.01}
                  max={5}
                  onChange={G}
                />
              )}
              <p>
                Larger C penalizes training violations more. In the radial
                kernel, larger gamma confines similarity to a smaller
                neighborhood.
              </p>
            </>
          ) : (
            <>
              <Range
                label="Tree count"
                value={n}
                min={1}
                max={100}
                step={1}
                onChange={N}
              />
              <Range
                label="Maximum depth"
                value={depth}
                min={1}
                max={10}
                step={1}
                onChange={D}
              />
              <p>
                {model === "forest"
                  ? "Averaging randomized trees reduces variance when their errors differ."
                  : "Trees sequentially correct errors using the negative gradient of the loss."}
              </p>
            </>
          )}
          <Button variant="primary" onClick={run}>
            {busy ? "Fitting…" : "Fit classifier"}
          </Button>
          {err && <p role="alert">{err}</p>}
        </fieldset>
      </div>
      <article
        className="prose"
        style={{ width: "100%", maxWidth: 760, margin: "36px auto" }}
      >
        {svm ? <Margin /> : model === "forest" ? <Forest /> : <Boosting />}
      </article>
    </>
  );
}
