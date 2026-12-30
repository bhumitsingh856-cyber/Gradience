"use client";
import { useState } from "react";
import {
  Play,
  Pause,
  StepBack,
  StepForward,
  RotateCcw,
  Square,
} from "lucide-react";
import { type Lab, current, start } from "@/store";
import {
  fit,
  isReg,
  isClass,
  iterative,
  simple,
  generate,
  presets,
} from "@/algorithms";
import { Button, Icon } from "@/components/ui";
import { Convergence } from "@/components/playground/Convergence";
import { Range } from "@/components/ui/Range";
export function Toolbar({ lab }: { lab: Lab }) {
  const { run, play, playing, jump, step, speed, replace } = lab(),
    { cursor: i, history: h } = run;
  return (
    <div className="toolbar row flex-wrap">
      <Button variant="primary" onClick={play}>
        {playing ? <Pause /> : <Play />}
        {playing ? "Pause" : i ? "Resume" : "Train"}
      </Button>
      <Icon label="Stop and return to start" onClick={() => jump(0)}>
        <Square />
      </Icon>
      <Icon
        label="Restart training"
        onClick={() => {
          replace(start(run.config));
          play();
        }}
      >
        <RotateCcw />
      </Icon>
      <Icon
        disabled={!i}
        label="Previous iteration"
        onClick={() => jump(i - 1)}
      >
        <StepBack />
      </Icon>
      <Icon
        label="Next iteration"
        onClick={() => (i < h.length - 1 ? jump(i + 1) : step())}
      >
        <StepForward />
      </Icon>
      <input
        className="grow"
        aria-label="Iteration timeline"
        type="range"
        min={0}
        max={h.length - 1}
        value={i}
        onChange={(e) => jump(+e.target.value)}
      />
      <input
        type="number"
        aria-label="Jump to iteration"
        value={i}
        min={0}
        max={h.length - 1}
        onChange={(e) => jump(+e.target.value)}
      />
      <span>/ {h.length - 1}</span>
      <select
        aria-label="Steps per second"
        value={speed}
        onChange={(e) => lab.setState({ speed: +e.target.value })}
      >
        {[1, 2, 4, 8, 16, 30].map((s) => (
          <option key={s} value={s}>
            {s} / s
          </option>
        ))}
      </select>
    </div>
  );
}
export function Controls({ lab }: { lab: Lab }) {
  const { run, edit, change, load } = lab(),
    { config: c } = run,
    { id, params: t, data } = c,
    f = current(run);
  const [kind, set] = useState(
    isReg(id) ? "Linear" : isClass(id) ? "Blobs" : "Clusters",
  );
  const param = (
    key: Exclude<keyof typeof t, "plus">,
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <Range
      label={label}
      value={t[key]}
      min={min}
      max={max}
      step={step}
      onChange={(v) => change({ [key]: v })}
    />
  );
  return (
    <div className="box stack controls">
      <h3>Parameters</h3>
      {id === "polynomial" && param("degree", "Degree", 1, 8)}
      {iterative(id) && id !== "kmeans" && (
        <>
          {f.weights.map((w, i) => (
            <Range
              key={i}
              label={"Weight · w" + (f.weights.length > 1 ? i + 1 : "")}
              value={w}
              onChange={(v) =>
                edit({ weights: f.weights.map((a, j) => (i === j ? v : a)) })
              }
            />
          ))}
          <Range label="Bias · b" value={f.b} onChange={(b) => edit({ b })} />
          {param("rate", "Learning rate · α", 0.0001, 1, 0.0001)}
        </>
      )}
      {["ridge", "lasso"].includes(id) &&
        param("lambda", "Penalty · λ", 0, 10, 0.05)}
      {["knn", "kmeans"].includes(id) &&
        param(
          "k",
          id === "knn" ? "Neighbors · k" : "Centroids · k",
          1,
          Math.min(data.length, 20),
        )}
      {id === "kmeans" && (
        <label>
          <input
            type="checkbox"
            checked={t.plus}
            onChange={() => change({ plus: !t.plus })}
          />{" "}
          K-Means++ seeding
        </label>
      )}
      {id === "tree" && param("depth", "Maximum depth", 1, 8)}
      {id === "dbscan" && (
        <>
          {param("eps", "Radius · ε", 0.01, 5, 0.01)}
          {param("min", "Minimum samples", 1, 30)}
        </>
      )}
      {isClass(id) && param("threshold", "Class threshold", 0, 1, 0.01)}
      {id === "pca" && (
        <p>
          Move points to change the covariance matrix and rotate the principal
          axis.
        </p>
      )}
      {simple(id) && (
        <Button
          onClick={() => {
            const { w, b } = fit(data);
            edit({ weights: [w], b });
          }}
        >
          Apply analytical fit
        </Button>
      )}
      {simple(id) && <Convergence run={run} />}
      <hr />
      <details>
        <summary>Dataset</summary>
        <div className="stack mt-4">
          <p>
            {data.length} observations · Seed {c.seed}
          </p>
          <select
            aria-label="Preset"
            value={kind}
            onChange={(e) => set(e.target.value)}
          >
            {presets
              .filter((p) => !isClass(id) || p !== "Clusters")
              .map((p) => (
                <option key={p}>{p}</option>
              ))}
          </select>
          <Button
            onClick={() => {
              if (confirm("Replace the current dataset and reset training?"))
                load({
                  ...c,
                  seed: c.seed + 1,
                  data: generate(kind, c.seed + 1, data.length),
                });
            }}
          >
            Regenerate data
          </Button>
          <details>
            <summary>Edit observations</summary>
            <div className="tableScroll">
              {data.map((p, i) => (
                <div key={i} className="row">
                  <button onClick={() => lab.setState({ selected: i })}>
                    {i + 1}
                  </button>
                  {(["x", "y", "c"] as const)
                    .filter((a) => a !== "c" || isClass(id))
                    .map((a) => (
                      <input
                        key={a + String(p[a])}
                        aria-label={a + " " + (i + 1)}
                        type="number"
                        defaultValue={p[a]}
                        step="any"
                        onBlur={(e) => {
                          if (+e.target.value !== p[a])
                            load({
                              ...c,
                              data: data.map((q, j) =>
                                i === j ? { ...q, [a]: +e.target.value } : q,
                              ),
                            });
                        }}
                      />
                    ))}
                </div>
              ))}
            </div>
          </details>
        </div>
      </details>
    </div>
  );
}
