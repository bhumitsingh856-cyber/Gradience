export type Point = { x: number; y: number; c: number };
export type XY = Pick<Point, "x" | "y">;
export const presets = [
  "Linear",
  "Polynomial",
  "Gaussian",
  "Blobs",
  "Circles",
  "Moons",
  "Spirals",
  "XOR",
  "Imbalanced",
  "Clusters",
  "Noisy",
] as const;
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}
export function generate(
  kind: string,
  seed = 42,
  n = 36,
  noise = 0.45,
): Point[] {
  const rng = random(seed),
    normal = () =>
      +(
        Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng())
      ).toFixed(10);
  return Array.from({ length: n }, (_, i) => {
    const c = kind === "Imbalanced" ? +(i % 10 === 0) : i % 2,
      t = rng() * Math.PI * 2,
      u = rng() * 8 - 4,
      v = rng() * 8 - 4,
      a = normal() * noise,
      b = normal() * noise,
      s = c * 2 - 1;
    switch (kind) {
      case "Gaussian":
        return { x: normal() * 1.4, y: normal() * 1.4, c };
      case "Blobs":
      case "Imbalanced":
        return { x: s * 1.4 + a * 2, y: s * 0.8 + b * 2, c };
      case "Circles":
        return {
          x: (1 + 2 * c) * Math.cos(t) + a * 0.55,
          y: (1 + 2 * c) * Math.sin(t) + b * 0.55,
          c,
        };
      case "Moons":
        return {
          x: 2 * Math.cos(t / 2) * s - s + a * 0.55,
          y: 2 * Math.sin(t / 2) * s - 0.5 * s + b * 0.55,
          c,
        };
      case "Spirals":
        return {
          x: s * t * 0.55 * Math.cos(t) + a * 0.45,
          y: s * t * 0.55 * Math.sin(t) + b * 0.45,
          c,
        };
      case "XOR":
        return { x: u, y: v, c: +(u * v > 0) };
      case "Clusters":
        return {
          x: [-2.4, 2, 0][i % 3] + a * 1.55,
          y: [-1.4, -1, 2.1][i % 3] + b * 1.55,
          c: i % 3,
        };
      default:
        return {
          x: u,
          y:
            (kind === "Polynomial" ? 0.32 * u * u - 1.7 : 0.76 * u + 0.64) +
            b * (kind === "Noisy" ? 3 : 1),
          c,
        };
    }
  });
}
export const mean = (a: number[]) =>
  a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
export const dist = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);
export function scale(data: Point[], method: string) {
  const f = (key: "x" | "y") => {
    const v = data.map((p) => p[key]),
      m = mean(v),
      low = Math.min(...v),
      high = Math.max(...v),
      sd = Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
    return (x: number) =>
      method === "center"
        ? x - m
        : method === "standardize"
          ? (x - m) / (sd || 1)
          : (x - low) / (high - low || 1);
  };
  const x = f("x"),
    y = f("y");
  return data.map((p) => ({ ...p, x: x(p.x), y: y(p.y) }));
}
export function split(data: Point[], seed: number) {
  const r = random(seed),
    shuffled = [...data];
  for (let i = data.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const n = Math.floor(data.length * 0.8);
  return [shuffled.slice(0, n), shuffled.slice(n)];
}
