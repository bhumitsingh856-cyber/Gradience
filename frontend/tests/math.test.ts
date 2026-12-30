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
  const path = trail(0.06).map((p) => land(p.x, p.y));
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
