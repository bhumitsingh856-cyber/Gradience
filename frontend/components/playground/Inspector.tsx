"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
import { type Lab, current } from "@/store";
import {
  evaluate,
  fit,
  linearStats,
  simple,
  dist,
  neighbors,
} from "@/algorithms";
import { num } from "@/lib/local";
import { useState } from "react";
import { Sigmoid, DecisionPath } from "@/components/visualization/ModelDetails";
import { Range } from "@/components/ui/Range";
export const Formula = ({ tex }: { tex: string }) => (
  <div
    className="formula"
    dangerouslySetInnerHTML={{
      __html: katex.renderToString(tex, {
        throwOnError: false,
        displayMode: true,
        output: "htmlAndMathml",
      }),
    }}
  />
);
export function Inspector({ lab }: { lab: Lab }) {
  const { run, selected: i, variable } = lab(),
    { config: c } = run,
    { id, data, params: t } = c,
    f = current(run),
    {
      weights: [w],
      b,
    } = f,
    p = data[i],
    r = evaluate(c, f),
    a = r.predictions[i],
    e = a - p.y,
    o = fit(data),
    [x, set] = useState(2);
  const chooseRow =
    data.length > 1 ? (
      <Range
        label="Inspect row"
        min={1}
        max={data.length}
        step={1}
        value={i + 1}
        onChange={(n) => lab.setState({ selected: n - 1 })}
      />
    ) : null;
  if (!simple(id))
    return (
      <div className="box stack">
        <h3>Inside the calculation</h3>
        {chooseRow}
        <code>
          Observation {i + 1} · output {num(a)}
        </code>
        {r.pc && (
          <>
            <code>
              Σ = [[{num(r.pc.xx)}, {num(r.pc.xy)}], [{num(r.pc.xy)},{" "}
              {num(r.pc.yy)}]]
            </code>
            <p>
              First unit eigenvector ({num(r.pc.dx)}, {num(r.pc.dy)}). Project
              the centered point onto it using the dot product.
            </p>
          </>
        )}
        {r.rule && <DecisionPath c={c} p={p} />}
        {id === "logistic" && <Sigmoid p={p} f={f} t={t.threshold} />}
        {r.dbscan && (
          <p>
            Within ε of this point including itself ·{" "}
            {r.dbscan.near[i].map((v) => v + 1).join(", ")}
          </p>
        )}
        {id === "knn" && (
          <code>
            {neighbors(data, p, t.k)
              .map(
                (v) =>
                  "#" +
                  (v.i + 1) +
                  " · distance " +
                  num(v.d) +
                  " · class " +
                  v.c,
              )
              .join("\n")}
          </code>
        )}
        {id === "kmeans" &&
          f.centers.map((q, j) => (
            <code key={j}>
              Centroid {j + 1} · ({num(q.x)}, {num(q.y)}) · distance{" "}
              {num(dist(q, p))}
            </code>
          ))}
        {["polynomial", "logistic", "ridge", "lasso"].includes(id) && (
          <>
            <p>
              {id === "polynomial"
                ? "Basis (x/4)ʲ"
                : id === "logistic"
                  ? "Sigmoid of w₁x + w₂y + b"
                  : id === "lasso"
                    ? "MSE gradient before soft thresholding"
                    : "MSE plus squared penalty"}
            </p>
            <code>
              Weight gradients [{r.gradients.map((g) => num(g)).join(", ")}] ·
              bias gradient {num(r.db)} · loss {num(r.loss)}
            </code>
          </>
        )}
        {id === "bayes" && (
          <p>
            {([0, 1] as const).map((label) => {
              const rows = data.filter((d) => d.c === label);
              if (!rows.length)
                return (
                  <span key={label}>Class {label} has no observations. </span>
                );
              const density = (key: "x" | "y") => {
                const m = rows.reduce((s, d) => s + d[key], 0) / rows.length;
                const v =
                  rows.reduce((s, d) => s + (d[key] - m) ** 2, 0) /
                    rows.length +
                  1e-8;
                return (
                  Math.exp(-((p[key] - m) ** 2) / (2 * v)) /
                  Math.sqrt(2 * Math.PI * v)
                );
              };
              const prior = rows.length / data.length;
              return (
                <span key={label}>
                  Class {label} · prior {num(prior)} × density x{" "}
                  {num(density("x"), 5)} × density y {num(density("y"), 5)} ≈{" "}
                  {(prior * density("x") * density("y")).toPrecision(4)}
                  <br />
                </span>
              );
            })}
            Divide the class 1 product by the sum of both products. Posterior
            P(1) ≈ {num(a, 5)}.
          </p>
        )}
      </div>
    );
  const vars: Record<string, [number, string]> = {
    w: [
      w,
      "Slope of the amber line. A unit increase in x changes ŷ by w. Subtract α times the weight gradient to update it.",
    ],
    b: [
      b,
      "Intercept at x = 0. Shifts every prediction by the same amount. Subtract α times the bias gradient.",
    ],
    x: [
      p.x,
      "Horizontal coordinate of the selected observation. Multiplies the slope.",
    ],
    y: [
      p.y,
      "Observed target at this point. Its distance from the line gives the residual magnitude.",
    ],
    ŷ: [a, "Height of the fitted line at this x, computed as wx + b."],
    α: [
      t.rate,
      "Step size. Multiplies each gradient, controlling the movement along the loss surface.",
    ],
    n: [
      data.length,
      "Number of training rows. Divides the total squared error to give MSE.",
    ],
    L: [
      r.loss,
      "Mean squared error. Each orange segment contributes its length squared in target units.",
    ],
  };
  return (
    <div className="box stack">
      <div className="sectionhead">
        <h3>Equation inspector</h3>
        <span className="muted">Observation {i + 1}</span>
      </div>
      {chooseRow}
      <Formula
        tex={
          "\\hat y = wx+b = (" +
          num(w) +
          ")(" +
          num(p.x) +
          ") + (" +
          num(b) +
          ") \\approx " +
          num(a)
        }
      />
      <div className="row flex-wrap">
        {Object.keys(vars).map((v) => (
          <button
            key={v}
            className="chip"
            aria-pressed={variable === v}
            onClick={() => lab.setState({ variable: v })}
          >
            {v}
          </button>
        ))}
      </div>
      <p>
        <b className="accent">
          {variable} = {num(vars[variable][0])}{" "}
        </b>{" "}
        · {vars[variable][1]}
      </p>
      <code>
        e = ŷ − y ≈ {num(a)} − ({num(p.y)}) ≈ {num(e)} · e² ≈ {num(e * e)}
      </code>
      <Formula
        tex={
          "L=\\frac{1}{n}\\sum_i(\\hat y_i-y_i)^2=\\frac{" +
          num(r.loss * data.length) +
          "}{" +
          data.length +
          "}\\approx " +
          num(r.loss)
        }
      />
      <Formula
        tex={
          "\\frac{\\partial L}{\\partial w}=\\frac{2}{n}\\sum_i e_i x_i\\approx " +
          num(r.gradients[0]) +
          "\\qquad \\frac{\\partial L}{\\partial b}=\\frac{2}{n}\\sum_i e_i\\approx " +
          num(r.db)
        }
      />
      <code>
        w′ = w − α ∂L/∂w ≈ {num(w)} − {t.rate} × ({num(r.gradients[0])}) ≈{" "}
        {num(w - t.rate * r.gradients[0])}
        {"\n"}b′ = b − α ∂L/∂b ≈ {num(b)} − {t.rate} × ({num(r.db)}) ≈{" "}
        {num(b - t.rate * r.db)}
      </code>
      <details>
        <summary>Inspect each contribution</summary>
        <div className="tableScroll">
          <table>
            <thead>
              <tr>
                {["#", "x", "y", "ŷ", "e²", "2ex/n", "2e/n"].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((q, j) => {
                const y = r.predictions[j],
                  e = y - q.y;
                return (
                  <tr key={j} onClick={() => lab.setState({ selected: j })}>
                    <td>{j + 1}</td>
                    {[
                      q.x,
                      q.y,
                      y,
                      e * e,
                      (2 * e * q.x) / data.length,
                      (2 * e) / data.length,
                    ].map((v, k) => (
                      <td key={k}>{num(v)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
      <p>
        Analytical minimum · w = {num(o.w)}, b = {num(o.b)}, MSE ={" "}
        {num(linearStats(data, o.w, o.b).loss)}.{" "}
        {o.singular && "Constant x makes the slope non-unique. We use w = 0."}
      </p>
      <Range label="Predict at x" value={x} onChange={set} />
      <code>
        ŷ({x}) = {num(w * x + b)}
      </code>
    </div>
  );
}
