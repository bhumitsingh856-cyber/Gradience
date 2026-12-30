import { mean, dist, type XY } from "./data";
export type Sample = [number, number, number];
export function fitPlane(points: Sample[]) {
  const [x, y, z] = [0, 1, 2].map((i) => mean(points.map((p) => p[i])));
  const cov = (i: number, j: number) =>
    mean(points.map((p) => (p[i] - [x, y, z][i]) * (p[j] - [x, y, z][j])));
  const xx = cov(0, 0),
    xy = cov(0, 1),
    yy = cov(1, 1),
    xz = cov(0, 2),
    yz = cov(1, 2),
    det = xx * yy - xy * xy;
  if (det <= Number.EPSILON * xx * yy)
    throw Error("The features do not identify a unique plane.");
  const a = (xz * yy - yz * xy) / det,
    b = (yz * xx - xz * xy) / det;
  return [a, b, z - a * x - b * y] as Sample;
}
export function principal(points: Sample[]) {
  const center = [0, 1, 2].map((j) => mean(points.map((p) => p[j])));
  const rows = points.map((p) => p.map((v, j) => v - center[j]));
  const C = center.map((_, i) =>
    center.map((_, j) => mean(rows.map((p) => p[i] * p[j]))),
  );
  const dot = (a: number[], b: number[]) =>
    a.reduce((s, v, i) => s + v * b[i], 0);
  // Iterate from all three axes in case one start is orthogonal to the leading component.
  const directions = C.map((_, i) => {
    let u = [0, 1, 2].map((j) => Number(i === j));
    for (let t = 0; t < 90; t++) {
      const next = C.map((row) => dot(row, u)),
        norm = Math.hypot(...next);
      if (!norm) break;
      u = next.map((v) => v / norm);
    }
    return {
      u,
      value: dot(
        u,
        C.map((row) => dot(row, u)),
      ),
    };
  });
  const { u, value } = directions.sort((a, b) => b.value - a.value)[0],
    total = C.reduce((s, row, i) => s + row[i], 0);
  return {
    C,
    u,
    center,
    fraction: value / total,
    loss: Math.max(0, total - value),
    projected: rows.map((p) => u.map((v, i) => center[i] + dot(p, u) * v)),
  };
}
export function hierarchy(points: XY[], linkage: string) {
  const distances = points.map((p) => points.map((q) => dist(p, q)));
  type Node = { members: number[]; height: number; left?: Node; right?: Node };
  const groups: Node[] = points.map((_, i) => ({ members: [i], height: 0 }));
  const merges: Node[] = [];
  while (groups.length > 1) {
    let a = 0,
      b = 1,
      height = Infinity;
    groups.forEach((p, i) =>
      groups.slice(i + 1).forEach((q, j) => {
        const values = p.members.flatMap((s) =>
          q.members.map((t) => distances[s][t]),
        );
        const cost =
          linkage === "single"
            ? Math.min(...values)
            : linkage === "complete"
              ? Math.max(...values)
              : mean(values);
        if (cost < height) {
          height = cost;
          a = i;
          b = i + 1 + j;
        }
      }),
    );
    const left = groups[a],
      right = groups[b],
      merged = {
        members: [...left.members, ...right.members],
        height,
        left,
        right,
      };
    merges.push(merged);
    groups.splice(b, 1);
    groups[a] = merged;
  }
  return { merges, distances, root: groups[0] };
}
