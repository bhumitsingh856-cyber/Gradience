import { mean, random } from "./data";
export type Lab = {
  label: string;
  max: number;
  start: number;
  step?: number;
  min?: number;
  run: (
    v: number,
    seed: number,
  ) => { bars: Record<string, number>; note: string; rows?: string[][] };
};
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const fmt = (x: number) => String(+x.toFixed(3));
const target = [2, 3, 2, 7, 6, 9, 8, 13, 12, 11, 17, 18];
const inputs = target.map((_, i) => [i + 1, (i * 7) % 11]);
// Minimize within-leaf squared deviations, or their L2-penalized analogue.
function split(
  ids: number[],
  y: number[],
  lambda = 0,
  axes = [0],
  rng?: () => number,
) {
  const score = (a: number[]) =>
    sum(a.map((i) => y[i])) ** 2 / (a.length + lambda);
  let best = {
    gain: -Infinity,
    left: ids,
    right: [] as number[],
    axis: 0,
    cut: 0,
  };
  for (const axis of axes) {
    const values = [...new Set(ids.map((i) => inputs[i][axis]))].sort(
      (a, b) => a - b,
    );
    const cuts = values.slice(1).map((v, i) => (v + values[i]) / 2);
    for (const cut of rng && cuts.length
      ? [cuts[Math.floor(rng() * cuts.length)]]
      : cuts) {
      const left = ids.filter((i) => inputs[i][axis] <= cut),
        right = ids.filter((i) => inputs[i][axis] > cut);
      const gain = score(left) + score(right) - score(ids);
      if (gain > best.gain) best = { gain, left, right, axis, cut };
    }
  }
  return best;
}
const all = target.map((_, i) => i);
function bag(
  kind: string,
  count: number,
  seed: number,
  train = all,
  query = 5,
) {
  const rng = random(seed),
    pred: number[] = [],
    rows = [["Tree", "Drawn row numbers", "Split", "Forecast"]];
  for (let t = 0; t < count; t++) {
    const ids =
      kind === "extra-trees"
        ? train
        : train.map(() => train[Math.floor(rng() * train.length)]);
    const axes = kind === "forest-lab" ? [Math.floor(rng() * 2)] : [0, 1];
    const { left, right, axis, cut } = split(
      ids,
      target,
      0,
      axes,
      kind === "extra-trees" ? rng : undefined,
    );
    const leaf = !right.length || inputs[query][axis] <= cut ? left : right;
    const p = mean(leaf.map((i) => target[i]));
    const eligible = kind !== "oob" || !ids.includes(query);
    if (eligible) pred.push(p);
    rows.push([
      String(t + 1),
      ids.map((i) => i + 1).join(" "),
      right.length ? "x" + (axis + 1) + " ≤ " + cut : "No split",
      eligible ? fmt(p) : "Excluded",
    ]);
  }
  return {
    rows,
    bars: Object.fromEntries(pred.map((v, i) => ["Vote " + (i + 1), v])),
    note: pred.length
      ? pred.length +
        " eligible trees · mean forecast " +
        fmt(mean(pred)) +
        " · actual demand for row 6 is 9. Each split sends the query (6, 2) to one leaf and returns its average demand."
      : "No tree omitted row 6. Add trees or resample.",
  };
}
function boost(rounds: number, lambda: number) {
  const pred = target.map(() => mean(target)),
    rows = [["Round", "Cut", "Left / right", "MSE"]],
    bars: Record<string, number> = {};
  for (let t = 0; t <= rounds; t++) {
    const errors = target.map((v, i) => v - pred[i]);
    const mse = mean(errors.map((v) => v * v));
    bars["Round " + t] = mse;
    if (t === rounds) break;
    const { left, right, cut } = split(all, errors, lambda);
    const updates = [left, right].map(
      (group) => sum(group.map((i) => errors[i])) / (group.length + lambda),
    );
    rows.push([
      String(t + 1),
      fmt(cut),
      updates.map(fmt).join(" / "),
      fmt(mse),
    ]);
    pred.forEach((p, i) => (pred[i] = p + 0.4 * updates[Number(i + 1 > cut)]));
  }
  return {
    rows,
    bars,
    note:
      "Training MSE by round. Table shows pre-update loss and unscaled leaf corrections. Rate 0.4 · row 6 prediction " +
      fmt(pred[5]) +
      " against 9.",
  };
}
function growth(steps: number) {
  const rows = [["Split", "Leaf first", "Level order"]],
    bars: Record<string, number> = {};
  for (const greedy of [true, false]) {
    const leaves = [all];
    for (let j = 0; j < steps; j++) {
      const candidates = leaves
        .map((g, i) => ({ ...split(g, target), i }))
        .filter((s) => s.right.length);
      if (greedy) candidates.sort((a, b) => b.gain - a.gain);
      const s = candidates[0];
      const group = leaves.splice(s.i, 1)[0];
      leaves.push(s.left, s.right);
      if (greedy) rows.push([String(j + 1)]);
      rows[j + 1].push(
        group[0] + 1 + "–" + (group.at(-1)! + 1) + " at " + s.cut,
      );
    }
    bars[greedy ? "Leaf-first MSE" : "Level-order MSE"] =
      sum(
        leaves.map((g) => {
          const m = mean(g.map((i) => target[i]));
          return sum(g.map((i) => (target[i] - m) ** 2));
        }),
      ) / target.length;
  }
  return {
    rows,
    bars,
    note: "Both start with the same 12 days of demand. Each row identifies the interval split. Level order uses a queue. Leaf first recalculates the best available gain.",
  };
}
const bagLab = (id: string): Lab => ({
  label: "Independent trees",
  min: 1,
  max: 12,
  start: 5,
  run: (n, s) => bag(id, n, s),
});
const stack = (blend: boolean): Lab => ({
  label: "First model forecast",
  min: 0,
  max: 20,
  start: 12,
  run: (x) => {
    const a = [3, 6, 7, 11, 15, 17],
      b = [4, 4, 10, 12, 11, 16],
      y = [2, 5, 9, 10, 14, 18];
    const ids = blend ? [4, 5] : a.map((_, i) => i);
    const w =
      sum(ids.map((i) => (a[i] - b[i]) * (y[i] - b[i]))) /
      sum(ids.map((i) => (a[i] - b[i]) ** 2));
    return {
      bars: {
        "Model A": x,
        "Model B": 8,
        "Equal average": (x + 8) / 2,
        "Meta prediction": w * x + (1 - w) * 8,
      },
      rows: [
        ["A", "B", "Target"],
        ...ids.map((i) => [a[i], b[i], y[i]].map(String)),
      ],
      note:
        "Using illustrative held-out forecasts, least squares learns weights " +
        fmt(w) +
        " and " +
        fmt(1 - w) +
        ". Change a future prediction without refitting the weights.",
    };
  },
});
export const ensembleLabs: Record<string, Lab> = {
  diversity: {
    label: "Error correlation",
    max: 1,
    start: 0.2,
    min: 0,
    step: 0.05,
    run: (r) => ({
      bars: Object.fromEntries(
        [1, 2, 5, 10, 50].map((n) => [n + " learners", r + (1 - r) / n]),
      ),
      note: "Variance of the average when each learner has variance one. Shared errors survive averaging.",
    }),
  },
  bootstrap: bagLab("bootstrap"),
  bagging: bagLab("bagging"),
  "forest-lab": bagLab("forest-lab"),
  "extra-trees": bagLab("extra-trees"),
  oob: bagLab("oob"),
  adaboost: {
    label: "Mistakes in ten rows",
    min: 1,
    max: 4,
    start: 2,
    run: (m) => {
      const alpha = Math.log((10 - m) / m) / 2;
      return {
        bars: Object.fromEntries(
          Array.from({ length: 10 }, (_, i) => [
            (i < m ? "Miss " : "Hit ") + (i + 1),
            i < m ? 0.5 / m : 0.5 / (10 - m),
          ]),
        ),
        note:
          "Original mass per row 0.1 · vote strength " +
          fmt(alpha) +
          ". After normalization the missed group receives half the total weight.",
      };
    },
  },
  "gradient-boost": {
    label: "Correction rounds",
    min: 1,
    max: 10,
    start: 4,
    run: (n) => boost(n, 0),
  },
  xgboost: {
    label: "L2 penalty",
    min: 0,
    max: 20,
    start: 3,
    run: (x) => boost(6, x),
  },
  lightgbm: { label: "Splits allowed", min: 1, max: 9, start: 4, run: growth },
  catboost: {
    label: "Prior strength",
    min: 1,
    max: 10,
    start: 2,
    run: (k, seed) => {
      const rng = random(seed),
        data = [1, 0, 1, 1, 0, 1]
          .map((v) => ({ v, r: rng() }))
          .sort((a, b) => a.r - b.r);
      let hits = 0;
      const bars: Record<string, number> = {};
      data.forEach(({ v }, i) => {
        bars["Row " + (i + 1) + " · y=" + v] = (hits + k * 0.5) / (i + k);
        hits += v;
      });
      return {
        bars,
        note: "One category in a shuffled training order. Only earlier labels enter the estimate. The first row always starts at the prior 0.5.",
      };
    },
  },
  stacking: stack(false),
  blending: stack(true),
  voting: {
    label: "Third score",
    min: 0,
    max: 1,
    step: 0.01,
    start: 0.05,
    run: (x) => ({
      bars: {
        "Hard vote share": (2 + Number(x >= 0.5)) / 3,
        "Soft probability": (0.6 + 0.7 + x) / 3,
      },
      note: "The other scores are 0.6 and 0.7. Use 0.5 as the positive cutoff for both rules.",
    }),
  },
  selection: {
    label: "Trees per model",
    min: 1,
    max: 12,
    start: 5,
    run: (n, s) => {
      const test = [2, 5, 9];
      const train = all.filter((i) => !test.includes(i));
      const rows = [["Method", "Day 3", "Day 6", "Day 10", "MAE", "RMSE"]];
      const bars: Record<string, number> = {};
      for (const [kind, label] of [
        ["bagging", "Bagging"],
        ["forest-lab", "Forest"],
        ["extra-trees", "Extra Trees"],
      ]) {
        const forecasts = test.map((i) =>
          mean(Object.values(bag(kind, n, s, train, i).bars)),
        );
        const errors = forecasts.map((p, j) => p - target[test[j]]);
        bars[label] = mean(errors.map(Math.abs));
        rows.push([
          label,
          ...forecasts.map(fmt),
          fmt(bars[label]),
          fmt(Math.sqrt(mean(errors.map((e) => e * e)))),
        ]);
      }
      return {
        bars,
        rows,
        note: "Shorter bars mean lower validation MAE. Each method trains on the same nine days with depth one. Held-out demands are 2, 9 and 11. Resampling changes tree randomness while keeping the split fixed. Three cases illustrate the calculation, too few to rank methods reliably.",
      };
    },
  },
};
