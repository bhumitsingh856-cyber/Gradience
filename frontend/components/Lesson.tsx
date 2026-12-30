"use client";
import { problems } from "@/content/practice";
import { Convergence } from "@/components/playground/Convergence";
import { useFits } from "./playground/useFits";
import { useState, useMemo } from "react";
import Link from "next/link";
import { type Lab, type Run, current } from "@/store";
import {
  simple,
  registry,
  fit,
  evaluate,
  isReg,
  isClass,
  split,
  train,
  linearStats,
  mean,
} from "@/algorithms";
import { Button } from "@/components/ui";
import { mark, num } from "@/lib/local";
export function Evaluation({ run }: { run: Run }) {
  const c = run.config;
  const configs = useMemo(
    () => (c.data.length > 1 && (isReg(c.id) || isClass(c.id)) ? [c] : []),
    [c],
  );
  const fits = useFits(configs, 80);
  if (configs.length && !fits)
    return <p role="status">Checking held-out observations…</p>;
  const fitModel = fits?.[0]?.run.history[0];
  if (configs.length && !fitModel) {
    return (
      <div className="box stack">
        <Diagnostics run={run} />
        <p role="alert">
          The validation fit diverged. Reduce the learning rate or standardize
          the inputs before repeating it.
        </p>
      </div>
    );
  }
  return <Results run={run} fitModel={fitModel} />;
}
import { Diagnostics } from "@/components/visualization/Diagnostics";
function Results({
  run,
  fitModel,
}: {
  run: Run;
  fitModel?: ReturnType<typeof train>;
}) {
  const c = run.config,
    r = evaluate(c, current(run));
  const [data, test] = split(c.data, c.seed);
  if (!fitModel)
    return (
      <div className="box stack">
        <h3>Current model</h3>
        <Diagnostics run={run} />
        <div className="metrics">
          {Object.entries(r.metrics).map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <strong>{num(v, 4)}</strong>
            </div>
          ))}
        </div>
        <p>{registry[c.id][3]}</p>
      </div>
    );
  const trainConfig = { ...c, data },
    f = fitModel,
    a = evaluate(trainConfig, f),
    b = evaluate(trainConfig, f, test);
  return (
    <div className="box stack">
      <Diagnostics run={run} />
      <h3>Training and validation</h3>
      <p>
        The active model uses all points. For a separate validation check, we
        refit from scratch on a seeded 80% split, using up to 80 iterations. A
        gap can indicate overfitting. Small samples make this estimate unstable.
      </p>
      <div className="tableScroll">
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Active</th>
              <th>Train · {data.length}</th>
              <th>Validation · {test.length}</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(r.metrics).map((k) => (
              <tr key={k}>
                <td>{k}</td>
                {[r, a, b].map((m, i) => (
                  <td key={i}>{num(m.metrics[k])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {isReg(c.id)
          ? "RMSE uses target units. MAE is less sensitive to large errors. R² is undefined for a constant target."
          : "TP and TN count correct classifications. FP counts false alarms, FN counts missed positives. Undefined precision or recall is reported as zero."}
      </p>
      <p>{registry[c.id][3]}</p>
      <Link className="link" href="/compare">
        Compare models on a common split →
      </Link>
    </div>
  );
}
export function Practice({ lab, go }: { lab: Lab; go: (s: string) => void }) {
  const { run } = lab(),
    c = run.config,
    f = current(run),
    r = evaluate(c, f),
    o = fit(c.data),
    min = linearStats(c.data, o.w, o.b).loss;
  const [answer, set] = useState(""),
    [msg, say] = useState("");
  const [prompt, solution, explanation] = problems[c.id];
  const [attempt, enter] = useState("");
  const [grade, check] = useState("");
  const [goal, pass, hint] = isReg(c.id)
    ? [
        "Get MSE within 0.05 of the best straight line or lower.",
        r.metrics.MSE <= min + 0.05,
        "Try a small positive learning rate and watch the loss.",
      ]
    : isClass(c.id)
      ? [
          "Achieve F1 ≥ 0.85 on these observations.",
          r.metrics.F1 >= 0.85,
          "Try adjusting the threshold.",
        ]
      : c.id === "pca"
        ? [
            "Retain at least 95% variance.",
            r.pc!.variance >= 0.95,
            "Align the points along one direction.",
          ]
        : c.id === "dbscan"
          ? [
              "Identify two clusters and at least one noise point.",
              r.dbscan!.k === 2 && r.metrics.Noise > 0,
              "Adjust ε or add an isolated point.",
            ]
          : [
              "Reduce inertia below the total squared distance to the global mean by 70%.",
              r.loss <
                0.3 *
                  c.data.reduce(
                    (s, p) =>
                      s +
                      (p.x - mean(c.data.map((q) => q.x))) ** 2 +
                      (p.y - mean(c.data.map((q) => q.y))) ** 2,
                    0,
                  ),
              "Try three centers and move them to their assigned means.",
            ];
  return (
    <div className="box stack">
      <small>{registry[c.id][4]} challenge</small>
      <h2>{goal}</h2>
      <div className="metrics">
        {Object.entries(r.metrics).map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <strong>{num(v, 4)}</strong>
          </div>
        ))}
      </div>
      <details>
        <summary>Hint</summary>
        <p>{hint}</p>
      </details>
      <Button onClick={() => go("Playground")}>Adjust model</Button>
      <Button
        variant="primary"
        onClick={() => {
          if (pass) mark("challenges", c.id);
          say(
            pass
              ? "Challenge complete. Try a different seed to test generalization."
              : "Keep experimenting. Check the hint and the current metrics.",
          );
        }}
      >
        Check result
      </Button>
      <p role="status">{msg}</p>
      <h3>Calculate the answer</h3>
      <label className="stack">
        {prompt}
        <input
          type="number"
          step="any"
          placeholder="Round to three decimals if needed"
          value={attempt}
          onChange={(e) => {
            enter(e.target.value);
            check("");
          }}
        />
      </label>
      <Button
        disabled={!attempt}
        onClick={() => {
          const ok = Math.abs(+attempt - solution) < 0.00051;
          if (ok) mark("calculations", c.id);
          check((ok ? "Correct. " : "Try again. ") + explanation);
        }}
      >
        Check calculation
      </Button>
      <p role="status">{grade}</p>
      {simple(c.id) && (
        <>
          <Convergence run={run} challenge />
          <h3>One step by hand</h3>
          <p>If w = 2, α = 0.1 and ∂L/∂w = 3, what is the next weight?</p>
          <input
            aria-label="Answer"
            type="number"
            value={answer}
            onChange={(e) => set(e.target.value)}
          />
          {answer && (
            <p>
              {+answer === 1.7
                ? "Correct. 2 − 0.1 × 3 = 1.7."
                : "Subtract the scaled gradient from the current weight."}
            </p>
          )}
          <h3>Debug the update</h3>
          <p>
            In the code lab, change the minus sign on the weight update to plus.
            Predict how loss changes, run the code and explain the result in
            your notes.
          </p>
          <Button onClick={() => go("Implementation")}>Open code</Button>
        </>
      )}
    </div>
  );
}
