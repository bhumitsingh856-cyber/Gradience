"use client";
import { useEffect, useState } from "react";
import {api} from "@/lib/api";
import { contours } from "d3-contour";
import { generate } from "@/algorithms";
import { num } from "@/lib/local";
import { Range } from "@/components/ui/Range";
import { Button } from "@/components/ui";
type Result = {
  accuracy: number;
  grid: number[];
  support: number[];
  importance: number[];
};
export default function Advanced() {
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
            style={{ background: "#122142" }}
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
                fill={m.value === 0 || !svm ? "#974de84a" : "none"}
                stroke={m.value === 0 || !svm ? "#e8d8ff" : "#9c92b7"}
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
                fill={c ? "#c394ff" : "#679eff"}
                stroke={result?.support.includes(i) ? "#ffe494" : "none"}
                strokeWidth=".18"
              />
            ))}
          </svg>
          {result && (
            <>
              <h3>Training accuracy · {num(result.accuracy * 100, 1)}%</h3>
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
    </>
  );
}
