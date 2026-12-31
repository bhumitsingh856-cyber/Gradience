type Coord = { x: number; y: number };
export function land(x: number, y: number) {
  return (
    0.025 +
    0.14 * (x * x + y * y) +
    0.77 * Math.exp(-4 * (x + 0.81) ** 2 - 3.4 * (y + 0.22) ** 2) +
    0.85 * Math.exp(-4.6 * (x - 0.81) ** 2 - 3 * (y + 0.67) ** 2) +
    0.26 * Math.exp(-6 * (x - 0.68) ** 2 - 5 * (y - 0.86) ** 2)
  );
}
export function trail(rate: number) {
  let x = -0.76,
    y = -0.25;
  const path = [{ x, y }],
    h = 1e-5;
  for (let n = 0; n < 56; n++) {
    const dx = (land(x + h, y) - land(x - h, y)) / (2 * h),
      dy = (land(x, y + h) - land(x, y - h)) / (2 * h);
    x -= rate * dx;
    y -= rate * dy;
    path.push({ x, y });
  }
  return path;
}
// Keep one projected surface per mounted canvas. Playback only changes the path.
const surfaces = new WeakMap<
  HTMLCanvasElement,
  { angle: number; light: boolean; layer: HTMLCanvasElement }
>();
export function paint(
  canvas: HTMLCanvasElement,
  angle: number,
  steps: Coord[],
  index: number,
  light: boolean,
) {
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 690, 370);
  const theta = 0.43 + angle,
    c = Math.cos(theta),
    s = Math.sin(theta);
  function project(x: number, y: number, z = land(x, y)) {
    return {
      x: 345 + 236 * (x * c - y * s),
      y: 242 + 80 * (x * s + y * c) - 158 * z,
      z,
      d: x * s + y * c,
    };
  }
  function line(points: Coord[], color: string, width = 1, fill = "") {
    ctx.beginPath();
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  const cached = surfaces.get(canvas);
  if (cached && cached.angle === angle && cached.light === light) {
    ctx.drawImage(cached.layer, 0, 0, 690, 370);
  } else {
    const axis = light ? "#78736980" : "#9c9d8977",
      grid = light ? "#827d6936" : "#9c9d8936";
    for (let i = -10; i <= 10; i++) {
      line([project(-1, i / 10, 0), project(1, i / 10, 0)], grid, 0.7);
      line([project(i / 10, -1, 0), project(i / 10, 1, 0)], grid, 0.7);
    }
    const a = project(-1, 1, 0),
      b = project(1, 1, 0),
      d = project(1, -1, 0);
    line([project(-1, 1, 1.27), a, b, d], axis, 1);
    ctx.font = "italic 17px Georgia";
    ctx.fillStyle = light ? "#444439" : "#d9d8ce";
    ctx.fillText("w₁", (a.x + b.x) / 2 - 10, (a.y + b.y) / 2 + 21);
    ctx.fillText("w₂", (b.x + d.x) / 2 + 6, (b.y + d.y) / 2 + 15);
    const N = 59,
      mesh = Array.from({ length: N + 1 }, (_, i) =>
        Array.from({ length: N + 1 }, (_, j) =>
          project((i * 2) / N - 1, (j * 2) / N - 1),
        ),
      );
    const cells = [];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++)
        cells.push([
          mesh[i][j],
          mesh[i + 1][j],
          mesh[i + 1][j + 1],
          mesh[i][j + 1],
        ]);
    cells.sort((a, b) => a[0].d - b[0].d);
    for (const cell of cells) {
      const p = cell[0],
        z = p.z,
        warm = Math.min(1, Math.max(0, z * 1.25)),
        opacity = 0.56 + 0.39 * warm;
      const stroke = light
        ? "rgba(37,91,73," + opacity + ")"
        : "rgba(" +
          Math.round(80 + 70 * warm) +
          "," +
          Math.round(144 + 75 * warm) +
          ",176," +
          opacity +
          ")";
      const fill = light ? "rgba(227,239,229,.96)" : "rgba(25,49,42,.96)";
      line(cell, stroke, 0.9, fill);
    }
    const layer = cached?.layer ?? document.createElement("canvas");
    layer.width = canvas.width;
    layer.height = canvas.height;
    layer.getContext("2d")!.drawImage(canvas, 0, 0);
    surfaces.set(canvas, { angle, light, layer });
  }
  const path = steps.slice(0, Math.floor(index) + 1),
    last = path.at(-1)!,
    q = steps[path.length] || last,
    u = index % 1;
  if (u)
    path.push({
      x: last.x + (q.x - last.x) * u,
      y: last.y + (q.y - last.y) * u,
    });
  const trail = path.map((p) => project(p.x, p.y)),
    end = trail.at(-1)!;
  ctx.shadowColor = "#633400";
  ctx.shadowBlur = 0;
  line(trail, light ? "#a8440e" : "#ffb37f", 3.3);
  function dot(p: Coord, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  trail.slice(0, -1).forEach((p, i) => {
    if (i % 2 === 0 || i < 10) {
      dot(p, 4.3, "#14221b");
      dot(p, 3.1, light ? "#a8440e" : "#ffe5c6");
    }
  });
  ctx.shadowBlur = 0;
  ctx.shadowColor = "#ffab36";
  dot(end, 14, "#46b99266");
  dot(end, 8, "#fff");
  dot(end, 6, "#c46028");
  ctx.shadowBlur = 0;
}
