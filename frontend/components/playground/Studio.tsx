"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ids,
  registry,
  type Id,
  generate,
  presets,
  preset,
  scale,
  split,
  isClass,
  mean,
  random,
} from "@/algorithms";
import { makeLab, start, validate } from "@/store";
import { restore, download, num } from "@/lib/local";
import { Scatter } from "@/components/visualization/Scatter";
import { Button } from "@/components/ui";
import { Range } from "@/components/ui/Range";
import Papa from "papaparse";
import { api } from "@/lib/api";
export default function Studio() {
  const router = useRouter();
  const [lab] = useState(() => makeLab("linear")),
    { run, load, error } = lab(),
    { config: c } = run,
    { data } = c;
  const [id, setId] = useState<Id>("linear"),
    [seed, seedTo] = useState(42),
    [n, size] = useState(50),
    [noise, setNoise] = useState(0.45),
    [kind, set] = useState("Linear"),
    [rows, table] = useState<string[][]>([]),
    [cols, pick] = useState([0, 1, 2]),
    [message, say] = useState("");
  const [train, test] = split(data, c.seed);
  function csv() {
    const input = rows
      .slice(1)
      .map((row) => cols.map((i) => row[i]?.trim() || ""));
    const points = input.map(([x, y, c]) => ({
      x: x === "" ? NaN : Number(x),
      y: y === "" ? NaN : Number(y),
      c: cols[2] === -1 ? 0 : c === "" ? NaN : Number(c),
    }));
    if (points.some((p) => !Number.isFinite(p.x + p.y + p.c))) {
      say("Use numeric columns and fill missing cells first.");
      return;
    }
    if (confirm("Replace all points with these rows?")) {
      load({ ...preset(id), data: points });
      say("");
    }
  }
  function show(rows: string[][]) {
    if (
      rows.length < 2 ||
      rows.length > 301 ||
      rows[0].length < 2 ||
      rows[0].length > 100
    ) {
      say("Choose 2–100 columns and 1–300 data rows.");
      return;
    }
    table(rows);
    pick([0, 1, rows[0].length >= 3 ? rows[0].length - 1 : -1]);
    say("");
  }
  function send() {
    try {
      restore(start(validate({ ...preset(id, c.seed), data })));
    } catch {
      say(
        "Check class labels and feature values. Scale large values before training.",
      );
    }
  }
  function choose(id: Id) {
    setId(id);
    load({
      ...preset(id, c.seed),
      data: data.map((p) => ({ ...p, c: isClass(id) ? +(p.c > 0) : p.c })),
    });
  }
  function corrupt() {
    const rng = random(seed);
    show([
      ["x", "y", "class"],
      ...data.map((p) => [
        rng() < 0.15 ? "" : String(p.x),
        String(p.y),
        String(p.c),
      ]),
    ]);
  }
  function impute() {
    const means = rows[0].map((_, j) =>
      mean(
        rows
          .slice(1)
          .map((row) => row[j])
          .filter(Boolean)
          .map(Number)
          .filter(Number.isFinite),
      ),
    );
    table(
      rows.map((row, i) =>
        i ? rows[0].map((_, j) => row[j] || String(means[j])) : row,
      ),
    );
  }
  return (
    <>
      <div className="split">
        <div className="box stack">
          <h3>Generate a sample</h3>
          <select
            aria-label="Generator"
            value={kind}
            onChange={(e) => set(e.target.value)}
          >
            {presets.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <Range
            label="Sample size"
            value={n}
            min={2}
            max={300}
            step={1}
            onChange={size}
          />
          <Range
            label="Noise"
            value={noise}
            min={0}
            max={2}
            onChange={setNoise}
          />
          <Range
            label="Seed"
            value={seed}
            min={0}
            max={10000}
            step={1}
            onChange={seedTo}
          />
          <Button
            onClick={() => {
              if (confirm("Replace the current points?")) {
                const id =
                  kind === "Clusters"
                    ? "kmeans"
                    : [
                          "Blobs",
                          "Circles",
                          "Moons",
                          "Spirals",
                          "XOR",
                          "Imbalanced",
                        ].includes(kind)
                      ? "logistic"
                      : kind === "Polynomial"
                        ? "polynomial"
                        : "linear";
                setId(id);
                load({
                  ...preset(id, seed),
                  data: generate(kind, seed, n, noise),
                });
              }
            }}
          >
            Generate
          </Button>
        </div>
        <div className="box stack">
          <h3>Load tabular data</h3>
          <p>
            CSV with a header, up to 300 rows and 1 MB. Processing stays on this
            device. Choose two numeric columns and an optional binary class.
          </p>
          <input
            type="file"
            aria-label="CSV file"
            accept=".csv"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 1e6) return say("File exceeds 1 MB.");
              const result = Papa.parse<string[]>(await f.text(), {
                skipEmptyLines: true,
              });
              if (result.errors.length) say("Check CSV formatting.");
              else show(result.data);
            }}
          />
          <p>Or inspect a teaching dataset from the local Python API.</p>
          <div className="row flex-wrap">
            {["iris", "wine", "cancer", "digits"].map((v) => (
              <Button
                key={v}
                onClick={async () => {
                  try {
                    show((await api.get("/data/" + v)).data);
                  } catch {
                    say(
                      "Dataset unavailable. Start the FastAPI service to load teaching datasets.",
                    );
                  }
                }}
              >
                {v}
              </Button>
            ))}
          </div>
        </div>
      </div>
      {rows.length > 0 && (
        <div className="box stack">
          <h3>Preview · {rows.length - 1} rows</h3>
          <div className="row flex-wrap">
            {["x", "y", "class"].map((key, i) => (
              <label key={i}>
                {key}{" "}
                <select
                  value={cols[i]}
                  onChange={(e) =>
                    pick(cols.map((v, j) => (i === j ? +e.target.value : v)))
                  }
                >
                  {i === 2 && <option value="-1">None</option>}
                  {rows[0].map((v, j) => (
                    <option key={j} value={j}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="tableScroll">
            <table>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>
                        {i ? (
                          <input
                            aria-label={"Row " + i + " column " + j}
                            value={cell}
                            onChange={(e) =>
                              table(
                                rows.map((r, a) =>
                                  i === a
                                    ? r.map((v, b) =>
                                        j === b ? e.target.value : v,
                                      )
                                    : r,
                                ),
                              )
                            }
                          />
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row flex-wrap">
            <Button onClick={impute}>Fill blanks with column means</Button>
            <Button onClick={csv}>Load selected columns</Button>
            <Button onClick={() => table([])}>Close preview</Button>
          </div>
        </div>
      )}
      {(message || error) && <p role="alert">{message || error}</p>}
      <div className="split">
        <div className="box flush">
          <Scatter lab={lab} run={run} />
        </div>
        <div className="box stack">
          <h3>Experiment with {data.length} points</h3>
          <select
            aria-label="Model"
            value={id}
            onChange={(e) => choose(e.target.value as Id)}
          >
            {ids.map((i) => (
              <option key={i} value={i}>
                {registry[i][0]}
              </option>
            ))}
          </select>
          <p>
            Draw using + or drag any point. Scaling below uses the whole sample
            for exploration. Fit transformations on training rows only when
            evaluating unseen data.
          </p>
          <div className="row flex-wrap">
            {["center", "standardize", "min-max"].map((v) => (
              <Button
                key={v}
                onClick={() => load({ ...c, data: scale(data, v) })}
              >
                {v}
              </Button>
            ))}
            <Button onClick={corrupt}>Introduce missing values</Button>
            <Button
              onClick={() =>
                load({ ...c, data: [...data, { x: 3, y: -9, c: 1 }] })
              }
            >
              Add outlier
            </Button>
          </div>
          <code>
            Mean x = {num(mean(data.map((p) => p.x)))} · Mean y ={" "}
            {num(mean(data.map((p) => p.y)))}
          </code>
          <div className="row flex-wrap">
            {[data, train, test].map((d, i) => (
              <Button
                key={i}
                onClick={() =>
                  download("data.csv", Papa.unparse(d), "text/csv")
                }
              >
                {["CSV", "Train", "Test"][i]} ({d.length})
              </Button>
            ))}
          </div>
          <Button variant="primary" onClick={send}>
            Open in workspace
          </Button>
          <Button
            disabled={data.length < 3}
            onClick={() => {
              sessionStorage.setItem(
                "comparison",
                JSON.stringify({
                  version: 1,
                  ...start(validate({ ...preset(id, c.seed), data })),
                }),
              );
              router.push("/compare");
            }}
          >
            Compare this dataset
          </Button>
        </div>
      </div>
    </>
  );
}
