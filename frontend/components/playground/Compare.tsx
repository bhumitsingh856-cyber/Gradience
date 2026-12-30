"use client";
import { useState, useMemo } from "react";
import {
  ids,
  registry,
  type Id,
  isClass,
  isReg,
  generate,
  preset,
  split,
  train,
  evaluate,
} from "@/algorithms";
import { Scatter } from "@/components/visualization/Scatter";
import { Range } from "@/components/ui/Range";
import { num } from "@/lib/local";
export default function Compare() {
  const [task, set] = useState("Regression"),
    [pair, choose] = useState<Id[]>(["linear", "polynomial"]),
    [seed, seedTo] = useState(42),
    [n, steps] = useState(80);
  const reg = task === "Regression",
    options = ids.filter(reg ? isReg : isClass);
  const results = useMemo(() => {
    const [data, test] = split(
      generate(reg ? "Polynomial" : "Moons", seed, 100),
      seed,
    );
    return pair.map((id) => {
      const c = { ...preset(id, seed), data },
        t0 = performance.now(),
        f = train(c, n),
        t1 = performance.now(),
        r = evaluate(c, f),
        t2 = performance.now();
      test.forEach((p) => r.predict(p));
      const t3 = performance.now();
      const val = evaluate(c, f, test);
      return {
        run: { config: c, cursor: 0, history: [f] },
        r,
        val,
        time: t1 - t0,
        inference: t3 - t2,
      };
    });
  }, [pair, reg, seed, n]);
  return (
    <>
      <p>
        Both models use the same seeded 80 training and 20 validation
        observations. Charts show training data. Timings use the browser clock
        and may round to zero.
      </p>
      <div className="box split">
        <Range
          label="Seed"
          value={seed}
          onChange={seedTo}
          min={0}
          max={100}
          step={1}
        />
        <Range
          label="Steps for iterative models"
          value={n}
          onChange={steps}
          min={1}
          max={200}
          step={1}
        />
      </div>
      <select
        value={task}
        aria-label="Task"
        onChange={(e) => {
          set(e.target.value);
          choose(reg ? ["logistic", "knn"] : ["linear", "polynomial"]);
        }}
      >
        <option>Regression</option>
        <option>Classification</option>
      </select>
      <div className="split">
        {results.map(({ run, r, val, time, inference }, i) => (
          <div className="stack box" key={i}>
            <select
              aria-label={"Model " + (i + 1)}
              value={pair[i]}
              onChange={(e) =>
                choose(
                  pair.map((a, j) => (i === j ? (e.target.value as Id) : a)),
                )
              }
            >
              {options.map((a) => (
                <option key={a} value={a}>
                  {registry[a][0]}
                </option>
              ))}
            </select>
            <Scatter run={run} />
            <code>
              Training {num(time)} ms · Inference {num(inference)} ms
            </code>
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Train</th>
                  <th>Validation</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(r.metrics).map((k) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{num(r.metrics[k])}</td>
                    <td>{num(val.metrics[k])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </>
  );
}
