import { it, expect } from "vitest";
import {
  fit,
  linearStats,
  generate,
  preset,
  train,
  ids,
  evaluate,
  next,
  init,
  classification,
  density,
  pca,
  split,
} from "../algorithms";
import { makeLab, parseRun } from "../store";
import { land, trail } from "../components/visualization/landscape";
it("checks simultaneous batch update and finite differences", () => {
  const data = generate("Noisy"),
    w = 0.31,
    b = 0.24,
    h = 1e-5,
    a = linearStats(data, w, b),
    loss = (x: number, y: number) => linearStats(data, x, y).loss;
  expect(a.dw).toBeCloseTo((loss(w + h, b) - loss(w - h, b)) / (2 * h), 7);
  expect(a.db).toBeCloseTo((loss(w, b + h) - loss(w, b - h)) / (2 * h), 7);
  const model = train({ ...preset("linear"), data }, 500),
    best = fit(data);
  expect(model.b).toBeCloseTo(best.b, 7);
  expect(model.weights[0]).toBeCloseTo(best.w, 7);
  expect(fit([{ x: 3, y: 4, c: 0 }])).toEqual({ w: 0, b: 4, singular: true });
});
it.each(ids)("%s produces reproducible results", (id) => {
  const c = preset(id),
    f = train(c, 30);
  expect(f).toEqual(train(preset(id), 30));
  expect(evaluate(c, f).predictions.every(Number.isFinite)).toBe(true);
  expect(f.loss).toBeLessThanOrEqual(init(c).loss + 1e-8);
});
it("restores and validates history", () => {
  const s = makeLab("linear");
  s.getState().step();
  const run = s.getState().run;
  s.getState().undo();
  expect(s.getState().run.cursor).toBe(0);
  s.getState().undo(true);
  expect(parseRun({ ...s.getState().run, version: 1 })).toEqual(run);
  expect(() => parseRun({ ...run, version: 1, cursor: 12 })).toThrow();
});
it("checks metrics, projection and unsupervised behavior", () => {
  const data = [
    { x: 0, y: 0, c: 0 },
    { x: 1, y: 1, c: 1 },
    { x: 6, y: 6, c: 1 },
  ];
  expect(classification(data, [0, 1, 0]).F1).toBeCloseTo(2 / 3);
  expect(pca(data).error).toBeCloseTo(0);
  expect(density(data, 2, 2).labels).toEqual([0, 0, -1]);
  expect(split(data, 5).flat().length).toBe(3);
  const c = preset("linear");
  expect(() => next(c, { ...init(c), weights: [1e10] })).toThrow();
});
it("the demo descends", () => {
  const steps = trail(0.06);
  expect(steps[0].x).toBeLessThan(0);
  expect(steps[0].x).toBeLessThan(steps[12].x);
  const path = steps.map((p) => land(p.x, p.y));
  expect(path[12]).toBeLessThan(path[0]);
  expect(path.every((v, i) => i === 0 || v <= path[i - 1] + 1e-9)).toBe(true);
});

import { roc, silhouette } from "../algorithms/diagnostics";
const data = [
  { x: 0, y: 0, c: 0 },
  { x: 1, y: 0, c: 0 },
  { x: 6, y: 0, c: 1 },
  { x: 7, y: 0, c: 1 },
];
it("ranks examples and handles tied predictions", () => {
  expect(roc(data, [0, 0, 1, 1])?.auc).toBe(1);
  expect(roc(data, [0, 0, 0, 0])?.auc).toBe(0.5);
  expect(roc(data, [1, 1, 0, 0])?.auc).toBe(0);
});
it("measures cluster overlap", () => {
  expect(silhouette(data, [0, 0, 1, 1])).toBeGreaterThan(0.8);
  expect(silhouette(data, [0, 1, 0, 1])).toBeLessThan(0);
});

import { fitPlane, hierarchy, principal } from "../algorithms/advanced";
it("fits an exact plane and rejects dependent features", () => {
  expect(
    fitPlane([
      [0, 0, 1],
      [1, 0, 3],
      [0, 1, -2],
      [1, 1, 0],
    ]),
  ).toEqual([2, -3, 1]);
  expect(() =>
    fitPlane([
      [0, 0, 0],
      [1, 1, 2],
      [2, 2, 4],
    ]),
  ).toThrow();
});
it("projects a collinear 3D sample without loss", () => {
  const result = principal([
    [-1, 0, 1],
    [0, 1, 3],
    [1, 2, 5],
  ]);
  expect(result.fraction).toBeCloseTo(1, 10);
  expect(result.loss).toBeCloseTo(0, 10);
});
it("distinguishes linkage rules on a line", () => {
  const points = [0, 1, 4].map((x) => ({ x, y: 0 }));
  expect(
    ["single", "complete", "average"].map(
      (m) => hierarchy(points, m).root.height,
    ),
  ).toEqual([3, 4, 3.5]);
});

import { knnScore, neighbors } from "../algorithms/models";
it("fast nearest votes match a full stable sort including ties", () => {
  const data = generate("Moons", 13, 300);
  data[1] = { ...data[0], c: 1 };
  for (const k of [1, 3, 20]) {
    const vote = knnScore(data, k);
    for (const p of data.slice(0, 32)) {
      expect(vote(p)).toBe(
        neighbors(data, p, k).reduce((s, r) => s + r.c, 0) / k,
      );
    }
  }
});

import { ensembleLabs } from "../algorithms/ensemble";
it("withholds row six from OOB voters and uses only the prior on the first category", () => {
  for (const seed of [7, 8, 9]) {
    const rows = ensembleLabs.oob.run(12, seed).rows!;
    for (const [, ids, , vote] of rows.slice(1)) {
      expect(vote === "Excluded").toBe(ids.split(" ").includes("6"));
    }
    expect(Object.values(ensembleLabs.catboost.run(2, seed).bars)[0]).toBe(0.5);
  }
});
it("scores all three stump methods against identical held-out observations", () => {
  const { rows, bars } = ensembleLabs.selection.run(7, 8);
  expect(rows).toHaveLength(4);
  for (const [label, a, b, c] of rows!.slice(1)) {
    expect(bars[label]).toBeCloseTo(
      (Math.abs(+a - 2) + Math.abs(+b - 9) + Math.abs(+c - 11)) / 3,
      2,
    );
  }
});
it("keeps every ensemble demonstration finite across control limits", () => {
  for (const lab of Object.values(ensembleLabs)) {
    for (const v of [lab.min ?? 1, lab.start, lab.max]) {
      for (const seed of [7, 8, 9]) {
        const result = lab.run(v, seed);
        expect(JSON.stringify(result)).not.toMatch(
          /NaN|Infinity|null|undefined/,
        );
      }
    }
  }
});
it("redistributes AdaBoost mass and lowers squared loss over boosting rounds", () => {
  for (let misses = 1; misses <= 4; misses++) {
    const weights = Object.values(ensembleLabs.adaboost.run(misses, 7).bars);
    expect(weights.reduce((x, y) => x + y, 0)).toBeCloseTo(1);
    expect(weights.slice(0, misses).reduce((x, y) => x + y, 0)).toBeCloseTo(
      0.5,
    );
  }
  for (const id of ["gradient-boost", "xgboost"]) {
    const losses = Object.values(ensembleLabs[id].run(4, 7).bars);
    expect(losses.length).toBeGreaterThan(1);
    losses.slice(1).forEach((loss, i) => expect(loss).toBeLessThan(losses[i]));
  }
});

import { activate, simulate, optimize, controls } from "../algorithms/deep";
import { deep } from "../content/deep/path";
import { reading } from "../content/reading";
it("resolves teaching resources and every DL frame", () => {
  expect(new Set(deep.map((l) => l.id)).size).toBe(deep.length);
  expect(new Set(deep.map((l) => l.sim)).size).toBe(deep.length);
  for (const l of deep) {
    for (const key of l.refs) expect(reading[key][4]).toMatch(/^https:/);
    for (let k = 0; k <= 24; k++) {
      const f = simulate(l.sim, k, controls[l.sim]?.[4] ?? 1, 0, 3, 2);
      expect(JSON.stringify(f)).not.toMatch(/null|NaN|Infinity/);
    }
  }
});
it("checks network derivatives, moment updates, masking, convolution and matrix products", () => {
  const run = (s: string, k = 0, x = 1, m = 0) => simulate(s, k, x, m, 3, 2);
  expect(activate(0, 4)).toBe(0.5);
  expect(run("graph", 0, 2).values).toEqual([2, 2, 4, 16, 8, 16]);
  expect(run("graph", 6, 2).values[3]).toBeCloseTo(5.76);
  expect(run("attention", 0, 2, 1).values).toEqual([1, 0, 0]);
  expect(run("matrix", 0, 4).values).toEqual([8, 3, 11]);
  expect(run("conv", 1).values[0]).toBe(8);
  expect(run("pool", 0, 2).values[0]).toBe(2);
  const paths = optimize(0.1, 2, false);
  expect(paths[0][2]).toBeCloseTo(1.92);
  expect(paths[1][2]).toBeCloseTo(1.38);
  expect(paths[5][1]).toBeCloseTo(2.9);
  expect(paths[6][1]).toBeCloseTo(2.87);
});

it("checks reverse-mode hidden gradients against whole-network finite differences", () => {
  for (const mode of [0, 4, 5, 6, 7]) {
    const run = (x: number, step: number) =>
      simulate("network", step, x, mode, 3, 2);
    const f = run(0.7, 6);
    const analytic = f.values.reduce(
      (total, v, i) => total + v * f.links![0][i][0],
      0,
    );
    const loss = (x: number) => (run(x, 3).values[0] - 1) ** 2;
    expect(analytic).toBeCloseTo((loss(0.70001) - loss(0.69999)) / 0.00002, 5);
  }
});

it("steps through distinct calculations with finite results at both control limits", () => {
  for (const [id, [, min, max, , initial, last]] of Object.entries(controls)) {
    const first = simulate(id, 0, initial, 0, 3, 2);
    const next = simulate(id, 1, initial, 0, 3, 2);
    expect(next, id).not.toEqual(first);
    for (const value of [min, max]) {
      for (let k = 0; k <= last; k++) {
        const f = simulate(id, k, value, 0, 3, 2);
        expect(JSON.stringify(f), id).not.toMatch(/NaN|Infinity|null/);
        if (f.trace) expect(f.trace[k][2], id).toBe(f.values[0]);
        if (f.grid)
          for (const j of f.hot ?? [])
            expect(f.grid.flat()[j], id).toBeDefined();
        if (f.lines && f.active !== undefined)
          expect(f.lines[0][f.active], id).toBeDefined();
      }
    }
  }
});
it("matches lesson solutions for independent architecture and optimizer calculations", () => {
  const output = (id: string, k: number, v: number) =>
    simulate(id, k, v, 0, 3, 2).values[0];
  expect(output("partials", 4, 2)).toBe(10);
  expect(output("chain", 5, 3)).toBe(25);
  expect(output("autograd", 4, 2)).toBe(8);
  expect(output("neuron", 4, 0.2)).toBe(0);
  expect(output("kl", 3, 0.8)).toBeCloseTo(0);
  expect(output("lenet", 5, 32)).toBe(400);
  expect(output("inception", 3, 16)).toBe(12800);
  expect(output("mobile", 3, 16)).toBeCloseTo(200 / 1152);
  expect(output("bptt", 5, 0.8)).toBeCloseTo(1.92);
  expect(output("lstm", 5, 0.75)).toBeCloseTo(0.8 * Math.tanh(2));
  expect(output("gru", 4, 0.8)).toBeCloseTo(0.751016);
  expect(output("bert", 4, 2)).toBeCloseTo(0.3132617);
  expect(output("denoise", 4, 1)).toBeCloseTo(0.0625);
  expect(output("module", 3, 4)).toBe(17);
  expect(output("checkpoint", 4, 2)).toBe(1);
  expect(simulate("vit", 4, 1, 0, 3, 2).grid!.at(-1)).toEqual([4, 0, 2, 2]);
  expect(simulate("project", 3, 0.1, 0, 3, 2).values[2]).toBeCloseTo(0.0625);
});

import { gateCell, trajectory } from "../algorithms/deep";
it("matches gate projections, layer counts and momentum state", () => {
  const cell = gateCell(1, 0.5, 2, 1);
  expect(cell.cell).toBeCloseTo(1.8676, 3);
  expect(cell.hidden).toBeCloseTo(0.36, 3);
  expect(gateCell(1, 0.5, 2, 0).write).toBe(cell.write);
  expect(trajectory(5, 0.1, 2).s).toBeCloseTo(0.069604);
  expect(trajectory(2, 0.1, 2).path[2]).toBeCloseTo(0.6672);
  expect(
    simulate("cnn", 0, 8, 0, 3, 2).trace!.reduce((n, r) => n + r[2], 0),
  ).toBe(1443);
});

import { translate } from "../algorithms/deep";
it("changes cross attention with the query and preserves probability mass", () => {
  expect(translate(1, 1).attention[0]).toBeCloseTo(0.19557, 4);
  expect(translate(-1, 1).output).toBe("rouge");
  expect(translate(0, 3).output).toBe("fin");
  expect(translate(1, 1).probs.reduce((a, b) => a + b)).toBeCloseTo(1);
});
