type Coord = { x: number; y: number };

export function land(x: number, y: number) {
  return (
    0.025 +
    0.14 * (x * x + y * y) +
    0.87 * Math.exp(-4 * (x + 0.81) ** 2 - 3.4 * (y + 0.22) ** 2) +
    0.65 * Math.exp(-4.6 * (x - 0.81) ** 2 - 3 * (y + 0.28) ** 2) +
    0.41 * Math.exp(-6 * (x + 0.04) ** 2 - 5 * (y - 0.87) ** 2)
  );
}

export function trail(rate: number) {
  let x = -0.77,
    y = -0.19;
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

const daylight = [
  [109, 78, 242],
  [175, 76, 255],
  [249, 100, 164],
  [255, 152, 75],
  [255, 210, 78],
];
const midnight = [
  [74, 28, 148],
  [145, 48, 238],
  [252, 78, 146],
  [255, 137, 49],
  [255, 199, 80],
];
function color(z: number, x: number, light: boolean) {
  const colors = light ? daylight : midnight;
  const t = Math.max(0, Math.min(3.99, (z - 0.08) * 4.9));
  const j = Math.floor(t),
    blue = Math.max(0, Math.min(1, (212 - x) / 164)),
    pink = Math.max(0, Math.min(1, (x - 510) / 200));
  const values = colors[j].map((a, k) => {
    const v = a + (colors[j + 1][k] - a) * (t - j);
    const left = light ? [48, 203, 248] : [38, 155, 255];
    const c = v * (1 - blue) + left[k] * blue;
    const base = c * (1 - pink) + [176, 62, 199][k] * pink;
    const violet = light
      ? 0
      : Math.min(1, Math.max(0, (x - 70) / 100)) *
        Math.max(0, Math.min(1, (405 - x) / 115));
    return Math.round(
      base * (1 - violet) +
        violet * [116 + z * 57, 45 + z * 37, 200 + z * 55][k],
    );
  });
  return "rgb(" + values.join(",") + ")";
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
  const theta = 0.71 + angle,
    c = Math.cos(theta),
    s = Math.sin(theta);

  function project(x: number, y: number, z = land(x, y)) {
    return {
      x: 345 + 236 * (x * c - y * s),
      y: 264 + 65 * (x * s + y * c) - 173 * z,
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
    const grid = light ? "#ad93e49c" : "#8269ec8c";
    for (let i = -5; i <= 5; i++) {
      line([project(-1, i / 5, -0.08), project(1, i / 5, -0.08)], grid, 1);
      line([project(i / 5, -1, -0.08), project(i / 5, 1, -0.08)], grid, 1);
    }
    const N = canvas.clientWidth < 500 ? 40 : 56,
      mesh = Array.from({ length: N + 1 }, (_, i) =>
        Array.from({ length: N + 1 }, (_, j) => ({
          ...project((i * 2) / N - 1, (j * 2) / N - 1),
          gx: i,
          gy: j,
        })),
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
      const avgZ = (cell[0].z + cell[1].z + cell[2].z + cell[3].z) / 4;
      const fill = color(avgZ, cell[0].x, light);
      line(cell, fill, 1, fill);

      const a = cell[0],
        { gx, gy } = a;
      if (gx % 2 === 0) line([a, cell[3]], "rgba(255,255,255,.42)", 0.85);
      if (gy % 2 === 0) line([a, cell[1]], "rgba(255,255,255,.42)", 0.85);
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
  const trailPts = path.map((p) => project(p.x, p.y)),
    end = trailPts.at(-1)!;

  ctx.shadowColor = "#ff8cee";
  ctx.shadowBlur = 14;
  line(trailPts, "white", 4);

  function dot(p: Coord, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  trailPts.slice(0, -1).forEach((p, i) => {
    if (i % 3 === 0 && i < 14) {
      dot(p, 5, "white");
    }
  });
  dot(end, 14, light ? "rgba(113,69,232,0.22)" : "rgba(56,189,216,0.28)");
  dot(end, 8, "#ffffff");
  ctx.shadowBlur = 0;
}
