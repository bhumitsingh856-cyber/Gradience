"use client";
import { useState } from "react";
import { Range } from "./ui/Range";
import { ensembleLabs } from "@/algorithms/ensemble";
import { mean } from "@/algorithms";
type Values = Record<string, number>;
type Lab = [
  string,
  number,
  number,
  number,
  number,
  (x: number) => Values,
  string,
];
const labs: Record<string, Lab> = {
  encoding: [
    "Largest order",
    5,
    120,
    90,
    1,
    (x) => ({ Mean: (7 + x) / 3, Median: 5 }),
    "The median ignores the size of the largest order.",
  ],
  "select-features": [
    "Correlation",
    -1,
    1,
    0.8,
    0.05,
    (x) => ({ "Explained fraction": x * x, Remaining: 1 - x * x }),
    "The direction changes at zero. The squared association is symmetric.",
  ],
  robust: [
    "Absolute miss",
    0,
    12,
    6,
    0.5,
    (x) => ({
      "Half squared": (x * x) / 2,
      Huber: x < 2 ? (x * x) / 2 : 2 * x - 2,
    }),
    "The robust branch grows by two per unit after the cutoff.",
  ],
  kernel: [
    "Gamma",
    0,
    3,
    0.5,
    0.05,
    (x) => ({ "Distance 1": Math.exp(-x), "Distance 2": Math.exp(-4 * x) }),
    "Both similarities use the same kernel.",
  ],
  linkage: [
    "Third position",
    3,
    12,
    4,
    0.5,
    (x) => ({ Single: x - 1, Complete: x, Average: x - 0.5 }),
    "Each linkage uses the same two cross-group distances.",
  ],
  isolation: [
    "Spike position",
    3.1,
    15,
    9,
    0.1,
    (x) => ({ "Isolate first": (x - 3) / (x - 1), "Other split": 2 / (x - 1) }),
    "A wider empty interval makes isolation easier.",
  ],
  nested: [
    "Candidates",
    1,
    25,
    2,
    1,
    (x) => ({ "Inner fits": 12 * x, Refits: 4, Total: 12 * x + 4 }),
    "One refit follows each inner search.",
  ],
  cost: [
    "Fraud probability",
    0,
    1,
    0.3,
    0.05,
    (x) => ({ Alert: 2 * (1 - x), Pass: 8 * x }),
    "Prefer the smaller expected cost.",
  ],
  permutation: [
    "Rotation",
    0,
    4,
    1,
    1,
    (x) => ({
      Baseline: 0,
      "Shuffled MAE": mean(
        [0, 1, 2, 3].map((i) => 2 * Math.abs(i - ((i + x) % 4))),
      ),
    }),
    "Four positions return the column to its original order.",
  ],
  drift: [
    "Mobile fraction",
    0,
    1,
    0.6,
    0.05,
    (x) => ({ Training: 0.3, Live: x, Distance: Math.abs(x - 0.3) }),
    "The shift measures a change in mix, not accuracy.",
  ],
  paradigms: [
    "Flags",
    0,
    10,
    3,
    1,
    (x) => ({ "Flagged fraction": x / 10, "Other messages": 1 - x / 10 }),
    "Each flag moves a tenth of the probability mass from one category to the other.",
  ],
  math: [
    "Rooms",
    1,
    8,
    3,
    1,
    (x) => ({ Base: 80, Rooms: x * 20, Garden: 10, Total: 90 + x * 20 }),
    "The total changes by the room weight. The intercept stays fixed.",
  ],
  explore: [
    "Last receipt",
    5,
    100,
    36,
    1,
    (x) => ({ Mean: (14 + x) / 5, Median: 4 }),
    "The median stays put because the middle receipt never moves.",
  ],
  clean: [
    "Dollar gap",
    0,
    200,
    100,
    1,
    (x) => ({
      "Visits squared": 4,
      "Raw dollars squared": x * x,
      "Scaled dollars squared": (x / 50) ** 2,
    }),
    "Scaling changes which feature dominates a distance.",
  ],
  features: [
    "Distance",
    1,
    32,
    2,
    1,
    (x) => ({ "Raw gap": x, "Log gap": Math.log2(2 * x) - Math.log2(x) }),
    "A logarithm turns a ratio into a difference.",
  ],
  training: [
    "Passes",
    0,
    9,
    1,
    1,
    (x) => ({ Prediction: 6 - 6 * 0.5 ** x, Target: 6, Gap: 6 * 0.5 ** x }),
    "The remaining gap halves each time, so later corrections get smaller.",
  ],
  loss: [
    "Last miss",
    0,
    15,
    4,
    1,
    (x) => ({ "MAE (min)": (2 + x) / 3, "MSE (min²)": (2 + x * x) / 3 }),
    "A large miss grows much faster after squaring.",
  ],
  fit: [
    "Data weight",
    0,
    1,
    0.5,
    0.05,
    (x) => {
      const p = [6, 8, 10].map((y) => 4 + x * (y - 4)),
        m = mean(p);
      return {
        "Squared bias": (m - 8) ** 2,
        Variance: mean(p.map((v) => (v - m) ** 2)),
        Error: mean(p.map((v) => (v - 8) ** 2)),
      };
    },
    "A more responsive fit moves closer to the target on average but spreads out across samples.",
  ],
  regularize: [
    "Penalty",
    0,
    10,
    1,
    0.1,
    (x) => ({ Slope: 4 / (1 + x), "Lost slope": 4 - 4 / (1 + x) }),
    "A bigger penalty makes large weights more expensive.",
  ],
  validation: [
    "Hidden pair",
    1,
    3,
    1,
    1,
    (x) => {
      const a = [2, 4, 5, 7, 8, 10],
        test = a.splice(2 * x - 2, 2),
        loss = (m: number) => mean(test.map((v) => Math.abs(v - m)));
      return { "Honest MAE": loss(mean(a)), "Leaked MAE": loss(6) };
    },
    "The shortcut sees the held-out targets. Even a tie on one fold cannot justify leakage.",
  ],
  metrics: [
    "Threshold",
    0,
    1,
    0.5,
    0.05,
    (x) => {
      const tp = [0.3, 0.8, 0.9].filter((v) => v >= x).length,
        fp = [0.2, 0.4, 0.7].filter((v) => v >= x).length;
      return {
        "True positives": tp,
        "False positives": fp,
        "False negatives": 3 - tp,
        "True negatives": 3 - fp,
      };
    },
    "A higher cutoff moves predicted positives to the negative column. Look at which errors rise.",
  ],
  imbalance: [
    "Fraud (%)",
    1,
    20,
    1,
    1,
    (x) => ({
      "True alerts": 80 * x,
      "False alerts": 2 * (100 - x),
      "Missed fraud": 20 * x,
    }),
    "Even a small false alarm rate matters when most transactions are legitimate.",
  ],
  tune: [
    "Training rows",
    2,
    8,
    2,
    1,
    (x) => {
      const a = [2, 4, 9, 8, 7, 5, 6, 7].slice(0, x),
        loss = (b: number[]) => mean(b.map((v) => Math.abs(v - mean(a))));
      return { "Train MAE": loss(a), "Validation MAE": loss([4, 6, 6, 8]) };
    },
    "Adding a row can shift the fitted mean away from some held-out cases.",
  ],
  ensemble: [
    "Third probability",
    0,
    1,
    0.02,
    0.01,
    (x) => ({
      "Mean score": (1.06 + x) / 3,
      "Positive vote share": (2 + Number(x >= 0.5)) / 3,
    }),
    "One vote changes abruptly at the cutoff. Averaged probability changes smoothly.",
  ],
  reduce: [
    "Axis angle (°)",
    0,
    90,
    20,
    1,
    (x) => {
      const kept = Math.cos(((x - 45) * Math.PI) / 180) ** 2;
      return { Retained: kept, Lost: 1 - kept };
    },
    "At 45 degrees the axis lies along both points and no information is lost.",
  ],
  explain: [
    "Rooms",
    1,
    8,
    3,
    1,
    (x) => ({ Rooms: 15 * x, Garden: 20, Prediction: 120 + 15 * x }),
    "Only the room contribution changes. The estimate always includes the baseline.",
  ],
  production: [
    "Distance (km)",
    0,
    30,
    20,
    1,
    (x) => ({ "Training scale": (x - 10) / 5, "Refitted scale": (x - 15) / 5 }),
    "Changing the mean shifts every transformed value by exactly one unit.",
  ],
};
export function Demo({ id }: { id: string }) {
  return ensembleLabs[id] ? <EnsembleDemo id={id} /> : <SimpleDemo id={id} />;
}
function EnsembleDemo({ id }: { id: string }) {
  const lab = ensembleLabs[id];
  const [v, set] = useState(lab.start),
    [seed, draw] = useState(7);
  const { bars, rows, note } = lab.run(v, seed);
  const scale = Math.max(0.001, ...Object.values(bars).map(Math.abs));
  return (
    <figure className="mini">
      <small>Teaching model · calculated in your browser</small>
      <Range
        label={lab.label}
        value={v}
        min={lab.min ?? 1}
        max={lab.max}
        step={lab.step ?? 1}
        onChange={set}
      />
      {[
        "bootstrap",
        "bagging",
        "forest-lab",
        "extra-trees",
        "oob",
        "catboost",
        "selection",
      ].includes(id) && (
        <button className="btn outlineBtn" onClick={() => draw(seed + 1)}>
          Resample · seed {seed}
        </button>
      )}
      {Object.entries(bars).map(([k, value], i) => (
        <div key={k} className="bar">
          <span>{k}</span>
          <div>
            <i
              style={{
                width: (Math.abs(value) / scale) * 100 + "%",
                background: i % 2 ? "var(--green)" : "var(--accent)",
              }}
            />
          </div>
          <code>{+value.toFixed(3)}</code>
        </div>
      ))}
      <figcaption>{note}</figcaption>
      {rows && (
        <div className="tableScroll">
          <table>
            <thead>
              <tr>
                {rows[0].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(1).map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => (
                    <td key={j}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {[
        "bootstrap",
        "bagging",
        "forest-lab",
        "extra-trees",
        "oob",
        "gradient-boost",
        "xgboost",
        "lightgbm",
        "selection",
      ].includes(id) && (
        <details>
          <summary>See the shared training data</summary>
          <p>
            Day 1 through 12 · promotion index is 7 times the zero-based row
            number modulo 11. Demand is 2, 3, 2, 7, 6, 9, 8, 13, 12, 11, 17, 18.
            Boosting and growth examples use day alone. These tiny trees
            illustrate mechanics. Library examples use larger samples.
          </p>
        </details>
      )}
    </figure>
  );
}
function SimpleDemo({ id }: { id: string }) {
  const [name, min, max, start, step, calc, why] = labs[id];
  const [x, set] = useState(start);
  const values = Object.entries(calc(x)),
    span = Math.max(0.001, ...values.map(([, v]) => Math.abs(v)));
  return (
    <figure className="mini">
      <Range
        label={name}
        min={min}
        max={max}
        step={step}
        value={x}
        onChange={set}
      />
      {values.map(([k, v], i) => (
        <div className="bar" key={k}>
          <span>{k}</span>
          <div>
            <i
              style={{
                width: (100 * Math.abs(v)) / span + "%",
                background: i % 2 ? "var(--green)" : "var(--accent)",
              }}
            />
          </div>
          <code>{+v.toFixed(3)}</code>
        </div>
      ))}
      {id === "metrics" && (
        <table>
          <caption>Decisions at this threshold</caption>
          <thead>
            <tr>
              <th>Actual</th>
              <th>Flag</th>
              <th>Pass</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Generated</th>
              <td>{values[0][1]}</td>
              <td>{values[2][1]}</td>
            </tr>
            <tr>
              <th>Real</th>
              <td>{values[1][1]}</td>
              <td>{values[3][1]}</td>
            </tr>
          </tbody>
        </table>
      )}
      {id === "paradigms" && (
        <div>
          Assume each new message independently has the same chance of a flag.
          How many flags might the next four receive?
          <svg
            role="img"
            aria-label="Binomial probabilities for zero to four flags"
            viewBox="0 0 300 112"
          >
            {[1, 4, 6, 4, 1].map((c, i) => {
              const prob = c * (x / 10) ** i * (1 - x / 10) ** (4 - i);
              return (
                <g key={i} transform={"translate(" + (i * 60 + 30) + " 0)"}>
                  <rect
                    x={-16}
                    width={32}
                    y={90 - 70 * prob}
                    height={70 * prob}
                    fill="var(--green)"
                  />
                  <text
                    textAnchor="middle"
                    y={84 - 70 * prob}
                    fontSize={11}
                    fill="currentColor"
                  >
                    {+(prob * 100).toFixed(1)}%
                  </text>
                  <text
                    textAnchor="middle"
                    y={106}
                    fontSize={11}
                    fill="currentColor"
                  >
                    {i}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
      {id === "tune" && (
        <svg
          viewBox="0 0 300 104"
          aria-label="Learning curves for two to eight rows"
          role="img"
        >
          {["Train MAE", "Validation MAE"].map((k, i) => (
            <polyline
              key={k}
              fill="none"
              strokeWidth="2"
              stroke={i ? "var(--green)" : "var(--accent)"}
              points={Array.from({ length: 7 }, (_, j) =>
                [10 + 46 * j, 90 - 22 * calc(j + 2)[k]].join(","),
              ).join(" ")}
            />
          ))}
          <path
            stroke="currentColor"
            strokeDasharray="2 3"
            d={"M" + (10 + (x - 2) * 46) + " 0v90"}
          />
          <text x="10" y="102" fontSize="10" fill="currentColor">
            2 rows
          </text>
          <text x="255" y="102" fontSize="10" fill="currentColor">
            8 rows
          </text>
        </svg>
      )}
      <figcaption>
        Bar length shows magnitude relative to the largest current value. {why}
      </figcaption>
    </figure>
  );
}
export function Hill() {
  const [rate, set] = useState(0.25),
    [steps, move] = useState(1);
  const points = [0];
  for (let i = 0; i < steps; i++)
    points.push(points[i] - rate * 2 * (points[i] - 4));
  const scale = Math.max(5, ...points.map((p) => Math.abs(p - 4)));
  const pos = (p: number) =>
    [160 + ((p - 4) * 130) / scale, 133 - 116 * ((p - 4) / scale) ** 2].join(
      ",",
    );
  const last = points[steps];
  return (
    <figure className="mini">
      <Range
        label="Learning rate"
        min={0}
        max={1.2}
        step={0.05}
        value={rate}
        onChange={set}
      />
      <Range
        label="Updates"
        min={0}
        max={8}
        step={1}
        value={steps}
        onChange={move}
      />
      <svg
        viewBox="0 0 320 160"
        role="img"
        aria-label="Squared loss bowl with the steps taken by the estimate"
      >
        <polyline
          fill="none"
          stroke="var(--muted)"
          strokeWidth="1.5"
          points={Array.from({ length: 101 }, (_, j) =>
            pos(4 + scale * (j / 50 - 1)),
          ).join(" ")}
        />
        <polyline
          stroke="var(--accent)"
          strokeWidth="2"
          fill="none"
          points={points.map(pos).join(" ")}
        />
        {points.map((v, i) => (
          <circle
            key={i}
            cx={pos(v).split(",")[0]}
            cy={pos(v).split(",")[1]}
            r={i === steps ? 5 : 3}
            fill={i === steps ? "var(--green)" : "var(--accent)"}
          />
        ))}
        <text
          x="160"
          y="152"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10"
        >
          Prediction → · Minimum at 4
        </text>
        <text
          x="160"
          y="16"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10"
        >
          Higher error ↑
        </text>
      </svg>
      <code>
        Prediction {+last.toFixed(3)} · Squared error{" "}
        {+((last - 4) ** 2).toFixed(4)}
      </code>
      <figcaption>
        {rate === 0
          ? "No movement. The rate multiplies every correction by zero."
          : rate === 0.5
            ? "One step lands exactly at four."
            : rate < 0.5
              ? "Each step closes part of the remaining gap."
              : rate < 1
                ? "The estimate crosses four but lands closer each time."
                : rate === 1
                  ? "The estimate bounces between zero and eight with equal error."
                  : "The estimate moves farther from four on each update. Lower the rate."}{" "}
        The green dot marks the current estimate.
      </figcaption>
    </figure>
  );
}
