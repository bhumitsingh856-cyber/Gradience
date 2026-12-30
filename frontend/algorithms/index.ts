import { generate, mean, dist, type Point, type XY } from "./data";
import { classification, regression, pca } from "./math";
import { initial, nearest, tree, gaussian, knnScore, density } from "./models";
import { registry, isClass, isReg, iterative, type Id } from "./registry";
export * from "./registry";
export * from "./data";
export * from "./math";
export * from "./models";
export type Frame = {
  weights: number[];
  b: number;
  centers: XY[];
  loss: number;
};
export const defaults = {
  rate: 0.055,
  k: 3,
  degree: 2,
  lambda: 1,
  threshold: 0.5,
  eps: 0.72,
  min: 4,
  depth: 3,
  plus: true,
};
export type Params = typeof defaults;
export type Config = { id: Id; data: Point[]; seed: number; params: Params };
export function preset(id: Id, seed = 42): Config {
  return {
    id,
    seed,
    params: {
      ...defaults,
      rate: id === "polynomial" ? 0.32 : id === "logistic" ? 0.3 : 0.055,
    },
    data: generate(registry[id][2], seed, isReg(id) ? 28 : 75),
  };
}
export function features(id: Id, p: XY, params: Params) {
  return id === "polynomial"
    ? Array.from({ length: params.degree }, (_, i) => (p.x / 4) ** (i + 1))
    : id === "logistic"
      ? [p.x, p.y]
      : [p.x];
}
export function evaluate(
  { id, params: t, data }: Config,
  f: Frame,
  test = data,
) {
  if (!data.length) throw Error("Add observations to begin.");
  const { weights: w, b, centers } = f;
  const dt = id === "tree" ? tree(data, t.depth) : null,
    nb = id === "bayes" ? gaussian(data) : null;
  const score = (p: XY) =>
    features(id, p, t).reduce((s, x, i) => s + x * w[i], b);
  const vote = id === "knn" ? knnScore(data, t.k) : null;
  const predict = (p: XY) =>
    dt
      ? dt.predict(p)
      : nb
        ? nb(p)
        : id === "knn"
          ? vote!(p)
          : id === "logistic"
            ? 1 / (1 + Math.exp(-score(p)))
            : id === "kmeans"
              ? nearest(p, centers)
              : score(p);
  const dbscan = id === "dbscan" ? density(data, t.eps, t.min) : null,
    pc = id === "pca" ? pca(data) : null;
  const predictions = dbscan
    ? dbscan.labels
    : pc
      ? test.map((p) => (p.x - pc.x) * pc.dx + (p.y - pc.y) * pc.dy)
      : test.map(predict);
  const gradients = w.map(() => 0),
    metrics: Record<string, number> = {};
  let db = 0,
    loss = 0;
  if (isReg(id) || isClass(id)) {
    Object.assign(
      metrics,
      isReg(id)
        ? regression(test, predictions)
        : classification(test, predictions, t.threshold),
    );
    if (iterative(id)) {
      test.forEach((p, i) => {
        const e = predictions[i] - (id === "logistic" ? p.c : p.y),
          d = ((id === "logistic" ? 1 : 2) * e) / test.length;
        if (id === "logistic") {
          const z = score(p);
          loss +=
            (Math.max(0, z) - p.c * z + Math.log1p(Math.exp(-Math.abs(z)))) /
            test.length;
        } else loss += (e * e) / test.length;
        db += d;
        features(id, p, t).forEach((x, j) => (gradients[j] += x * d));
      });
      if (id === "ridge") {
        loss += t.lambda * w[0] ** 2;
        gradients[0] += 2 * t.lambda * w[0];
      }
      if (id === "lasso") loss += t.lambda * Math.abs(w[0]);
      if (id === "logistic") metrics["Log loss"] = loss;
    } else loss = 1 - metrics.Accuracy;
    if (dt) metrics.Nodes = dt.nodes;
  } else if (pc) {
    loss = pc.error;
    metrics["Retained variance"] = pc.variance;
    metrics["Projection MSE"] = loss;
  } else if (dbscan) {
    metrics.Clusters = dbscan.k;
    metrics.Noise = predictions.filter((c) => c < 0).length;
  } else {
    loss = test.reduce(
      (s, p, i) => s + dist(p, centers[predictions[i]]) ** 2,
      0,
    );
    metrics.Inertia = loss;
    metrics.Centroids = centers.length;
  }
  return {
    predict,
    predictions,
    metrics,
    loss,
    gradients,
    db,
    pc,
    dbscan,
    rule: dt?.rule,
  };
}
export function init(c: Config): Frame {
  const f = {
    weights: features(c.id, { x: 0, y: 0 }, c.params).map(() => 0),
    b: 0,
    centers:
      c.id === "kmeans"
        ? initial(c.data, c.params.k, c.seed, c.params.plus)
        : [],
    loss: 0,
  };
  return { ...f, loss: evaluate(c, f).loss };
}
export function next(c: Config, f: Frame): Frame {
  if (!iterative(c.id)) return f;
  const { gradients, db, predictions } = evaluate(c, f),
    { rate, lambda } = c.params;
  const centers = f.centers.map((q, i) => {
    const rows = c.data.filter((_, j) => predictions[j] === i);
    return rows.length
      ? { x: mean(rows.map((p) => p.x)), y: mean(rows.map((p) => p.y)) }
      : q;
  });
  const weights = f.weights.map((w, i) => {
    const v = w - rate * gradients[i];
    return c.id === "lasso"
      ? Math.sign(v) * Math.max(0, Math.abs(v) - rate * lambda)
      : v;
  });
  const g = { weights, b: f.b - rate * db, centers, loss: 0 };
  g.loss = evaluate(c, g).loss;
  if (!Number.isFinite(g.loss) || g.loss > 1e12)
    throw Error(
      "Loss diverged. Reduce the learning rate or scale the features.",
    );
  return g;
}
export function train(c: Config, n: number) {
  let f = init(c);
  for (let i = 0; i < n && iterative(c.id); i++) f = next(c, f);
  return f;
}
