import { mean, dist, random, type Point, type XY } from "./data";
export function initial(data: Point[], k: number, seed: number, plus: boolean) {
  const r = random(seed),
    pool = [...data],
    out: XY[] = [];
  while (out.length < k && pool.length) {
    const d = pool.map((p) =>
      plus && out.length ? Math.min(...out.map((c) => dist(c, p) ** 2)) : 1,
    );
    let target = r() * d.reduce((a, b) => a + b, 0);
    const i = d.findIndex((x) => (target -= x) <= 0);
    const { x, y } = pool.splice(i, 1)[0];
    out.push({ x, y });
  }
  return out;
}
export const nearest = (p: XY, c: XY[]) =>
  c.reduce((j, q, i) => (dist(p, q) < dist(p, c[j]) ? i : j), 0);
export function density(data: Point[], eps: number, min: number) {
  const near = data.map((p) =>
      data.flatMap((q, i) => (dist(p, q) <= eps ? [i] : [])),
    ),
    labels = data.map(() => -1);
  let k = 0;
  near.forEach((list, i) => {
    if (labels[i] >= 0 || list.length < min) return;
    const queue = new Set(list);
    for (const j of queue) {
      if (labels[j] >= 0) continue;
      labels[j] = k;
      if (near[j].length >= min) near[j].forEach((n) => queue.add(n));
    }
    k++;
  });
  return { labels, k, near };
}
export type TreeNode = {
  predict: (p: XY) => number;
  nodes: number;
  rule: string;
  probability: number;
  children?: [TreeNode, TreeNode];
  chooseLeft?: (p: XY) => boolean;
  split?: string;
};
export function tree(data: Point[], depth: number): TreeNode {
  const prob = mean(data.map((p) => p.c)),
    leaf = {
      probability: prob,
      predict: () => prob,
      nodes: 1,
      rule: "P(1) = " + prob.toFixed(2),
    };
  if (!depth || !prob || prob === 1) return leaf;
  let score = Infinity,
    axis: "x" | "y" = "x",
    cut = 0;
  for (const key of ["x", "y"] as const) {
    const sorted = [...data].sort((a, b) => a[key] - b[key]);
    let s = 0;
    for (let i = 1; i < data.length; i++) {
      s += sorted[i - 1].c;
      if (sorted[i - 1][key] === sorted[i][key]) continue;
      const a = s / i,
        b = (prob * data.length - s) / (data.length - i),
        cost = i * a * (1 - a) + (data.length - i) * b * (1 - b);
      if (cost < score) {
        score = cost;
        axis = key;
        cut = (sorted[i - 1][key] + sorted[i][key]) / 2;
      }
    }
  }
  if (!isFinite(score)) return leaf;
  const left = tree(
      data.filter((p) => p[axis] <= cut),
      depth - 1,
    ),
    right = tree(
      data.filter((p) => p[axis] > cut),
      depth - 1,
    );
  return {
    predict: (p) => (p[axis] <= cut ? left.predict(p) : right.predict(p)),
    nodes: 1 + left.nodes + right.nodes,
    probability: prob,
    children: [left, right],
    chooseLeft: (p) => p[axis] <= cut,
    split: axis + " ≤ " + cut.toFixed(2),
    rule:
      axis +
      " ≤ " +
      cut.toFixed(2) +
      " ? (" +
      left.rule +
      ") : (" +
      right.rule +
      ")",
  };
}
export function gaussian(data: Point[]) {
  const logs = [0, 1].map((c) => {
    const group = data.filter((p) => p.c === c);
    const terms = (["x", "y"] as const).map((key) => {
      const m = mean(group.map((p) => p[key])),
        v = mean(group.map((p) => (p[key] - m) ** 2)) + 1e-8;
      return (p: XY) => -0.5 * (Math.log(v) + (p[key] - m) ** 2 / v);
    });
    return (p: XY) =>
      Math.log(group.length / data.length) + terms[0](p) + terms[1](p);
  });
  return (p: XY) => 1 / (1 + Math.exp(logs[0](p) - logs[1](p)));
}
export function neighbors(data: Point[], p: XY, k: number) {
  return data
    .map((q, i) => ({ i, d: dist(p, q), c: q.c }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k);
}

// Reuse k slots across queries. Insert after equal distances to preserve row order.
export function knnScore(data: Point[], k: number) {
  const n = Math.min(k, data.length),
    distances = new Float64Array(n),
    labels = new Uint8Array(n);
  return (p: XY) => {
    distances.fill(Infinity);
    for (const q of data) {
      const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (d >= distances[n - 1]) continue;
      let j = n - 1;
      while (j > 0 && distances[j - 1] > d) {
        distances[j] = distances[j - 1];
        labels[j] = labels[j - 1];
        j--;
      }
      distances[j] = d;
      labels[j] = q.c;
    }
    let sum = 0;
    for (const label of labels) sum += label;
    return sum / n;
  };
}
