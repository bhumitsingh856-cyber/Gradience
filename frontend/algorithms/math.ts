import { mean, type Point } from "./data";
export function fit(data: Point[]) {
  const mx = mean(data.map((p) => p.x)),
    my = mean(data.map((p) => p.y)),
    v = mean(data.map((p) => (p.x - mx) ** 2));
  const w = v ? mean(data.map((p) => (p.x - mx) * (p.y - my))) / v : 0;
  return { w, b: my - w * mx, singular: v === 0 };
}
export function linearStats(data: Point[], w: number, b: number) {
  let loss = 0,
    dw = 0,
    db = 0;
  for (const p of data) {
    const e = w * p.x + b - p.y;
    loss += e * e;
    dw += 2 * e * p.x;
    db += 2 * e;
  }
  const n = data.length || 1;
  return { loss: loss / n, dw: dw / n, db: db / n };
}
export function regression(data: Point[], pred: number[]) {
  const m = mean(data.map((p) => p.y)),
    v = mean(data.map((p) => (p.y - m) ** 2));
  const errors = data.map((p, i) => p.y - pred[i]),
    mse = mean(errors.map((e) => e * e));
  return {
    MSE: mse,
    RMSE: Math.sqrt(mse),
    MAE: mean(errors.map(Math.abs)),
    "R²": v ? 1 - mse / v : NaN,
  };
}
export function classification(
  data: Point[],
  probs: number[],
  threshold = 0.5,
) {
  let TP = 0,
    FP = 0,
    TN = 0,
    FN = 0;
  data.forEach(({ c }, i) => {
    if (probs[i] >= threshold) {
      if (c) TP++;
      else FP++;
    } else if (c) FN++;
    else TN++;
  });
  const div = (a: number, b: number) => (b ? a / b : 0);
  return {
    Accuracy: div(TP + TN, data.length),
    Precision: div(TP, TP + FP),
    Recall: div(TP, TP + FN),
    F1: div(2 * TP, 2 * TP + FP + FN),
    TP,
    FP,
    TN,
    FN,
  };
}
export function pca(data: Point[]) {
  const x = mean(data.map((p) => p.x)),
    y = mean(data.map((p) => p.y)),
    xx = mean(data.map((p) => (p.x - x) ** 2)),
    yy = mean(data.map((p) => (p.y - y) ** 2)),
    xy = mean(data.map((p) => (p.x - x) * (p.y - y)));
  const angle = Math.atan2(2 * xy, xx - yy) / 2,
    dx = Math.cos(angle),
    dy = Math.sin(angle),
    lambda = (xx + yy + Math.hypot(xx - yy, 2 * xy)) / 2;
  return {
    x,
    y,
    dx,
    dy,
    xx,
    yy,
    xy,
    variance: lambda / (xx + yy || 1),
    error: Math.max(0, xx + yy - lambda),
    project: (p: Point) => {
      const t = (p.x - x) * dx + (p.y - y) * dy;
      return { x: x + t * dx, y: y + t * dy };
    },
  };
}
