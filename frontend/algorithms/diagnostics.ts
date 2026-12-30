import { mean, dist, type Point } from "./data";
export function roc(data: Point[], probs: number[]) {
  const sorted = data
    .map((p, i) => ({ score: probs[i], c: p.c }))
    .sort((a, b) => b.score - a.score);
  const pos = data.filter((p) => p.c === 1).length,
    neg = data.length - pos;
  if (!pos || !neg) return null;
  let tp = 0,
    fp = 0,
    auc = 0;
  const path = [{ x: 0, y: 0, precision: 1 }];
  sorted.forEach(({ c, score }, i) => {
    if (c === 1) tp++;
    else fp++;
    if (sorted[i + 1]?.score === score) return;
    const x = fp / neg,
      y = tp / pos,
      last = path.at(-1)!;
    auc += ((x - last.x) * (y + last.y)) / 2;
    path.push({ x, y, precision: tp / (tp + fp) });
  });
  return { path, auc };
}
export function silhouette(data: Point[], groups: number[]) {
  const keys = [...new Set(groups)];
  if (keys.length < 2 || keys.length >= data.length) return NaN;
  return mean(
    data.map((p, i) => {
      const intra = data.filter((_, j) => i !== j && groups[i] === groups[j]);
      if (!intra.length) return 0;
      const a = mean(intra.map((q) => dist(p, q)));
      const b = Math.min(
        ...keys
          .filter((k) => k !== groups[i])
          .map((k) =>
            mean(data.filter((_, j) => groups[j] === k).map((q) => dist(p, q))),
          ),
      );
      return (b - a) / (Math.max(a, b) || 1);
    }),
  );
}
