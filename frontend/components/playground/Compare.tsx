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
} from "@/algorithms";
import { useFits } from "./useFits";
import { parseRun } from "@/store";
import { Scatter } from "@/components/visualization/Scatter";
import { Range } from "@/components/ui/Range";
import { num } from "@/lib/local";
export default function Compare() {
  const [sample] = useState(() => {
    try {
      return parseRun(
        JSON.parse(sessionStorage.getItem("comparison") || "null"),
      ).config;
    } catch {
      return null;
    }
  });
  const [custom, setUseSample] = useState(!!sample);
  const binary = !!sample && isClass(sample.id);
  const [task, set] = useState(binary ? "Classification" : "Regression"),
    [pair, choose] = useState<Id[]>(
      binary ? ["logistic", "knn"] : ["linear", "polynomial"],
    ),
    [seed, seedTo] = useState(42),
    [n, steps] = useState(80);
  const reg = task === "Regression",
    options = ids.filter(reg ? isReg : isClass);
  const configs = useMemo(
    () =>
      pair.map((id) => ({
        ...preset(id, seed),
        data:
          custom && sample
            ? sample.data
            : generate(reg ? "Polynomial" : "Moons", seed, 100),
      })),
    [pair, seed, custom, sample, reg],
  );
  const results = useFits(configs, n);
  return (
    <>
      <p>
        Both models share an 80/20 split of{" "}
        {custom && sample ? sample.data.length : 100} observations. Charts show
        training data. Timings use the browser clock and may round to zero.
      </p>
      {sample && (
        <label>
          <input
            type="checkbox"
            checked={custom}
            onChange={(e) => {
              setUseSample(e.target.checked);
              if (e.target.checked) {
                set(binary ? "Classification" : "Regression");
                choose(binary ? ["logistic", "knn"] : ["linear", "polynomial"]);
              }
            }}
          />{" "}
          Use dataset from studio
        </label>
      )}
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
        disabled={custom}
        onChange={(e) => {
          set(e.target.value);
          choose(reg ? ["logistic", "knn"] : ["linear", "polynomial"]);
        }}
      >
        <option>Regression</option>
        <option>Classification</option>
      </select>
      <div className="split">
        {pair.map((_, i) => {
          const result = results?.[i];
          const { run, r, val, time, inference } = result || {};
          return (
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
              {!results ? (
                <p role="status">Fitting on the training split…</p>
              ) : run &&
                r &&
                val &&
                time !== undefined &&
                inference !== undefined ? (
                <>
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
                </>
              ) : (
                <p role="alert">
                  This fit diverged. Scale the columns in Dataset studio or
                  select another model.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
