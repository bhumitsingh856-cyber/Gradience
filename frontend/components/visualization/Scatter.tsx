"use client";
import { useTheme } from "next-themes";
import { useRef, useState, useMemo, useEffect } from "react";
import {
  ZoomIn,
  ZoomOut,
  Scan,
  Download,
  Trash2,
  Move,
  Plus,
  MousePointer2,
} from "lucide-react";
import { type Run, type Lab, current } from "@/store";
import {
  isReg,
  isClass,
  simple,
  fit,
  evaluate,
  type Point,
  type XY,
  neighbors,
} from "@/algorithms";
import { Icon, Button } from "@/components/ui";
import { num, download } from "@/lib/local";
const paper = [
  "#09694e",
  "#a34418",
  "#145fa7",
  "#704ab0",
  "#ae244b",
  "#796400",
];
const laboratory = [
  "#46b992",
  "#e6a16c",
  "#77baff",
  "#c5a1ff",
  "#fb7185",
  "#e6db60",
];
const W = 640,
  H = 372;
export function Scatter({
  run,
  lab,
  previous,
}: {
  run: Run;
  lab?: Lab;
  previous?: Run;
}) {
  const light = useTheme().resolvedTheme === "light",
    palette = light ? paper : laboratory,
    background = light ? "#fffefa" : "#141e1a";
  const { config: c } = run,
    { id, data, params: t } = c,
    f = current(run);
  const r = useMemo(() => evaluate(c, f), [c, f]),
    { pc } = r;
  const [res, setRes] = useState(simple(id)),
    [sq, setSq] = useState(false),
    [best, setBest] = useState(false),
    [mode, setMode] = useState("edit"),
    [cls, setCls] = useState(0);
  const selected = lab?.getState().selected || 0,
    reg = isReg(id),
    binary = isClass(id);
  const [view, setView] = useState({ x: 0, y: 0, z: 1 }),
    svg = useRef<SVGSVGElement>(null),
    drag = useRef<{
      i: number;
      p: XY;
      view: typeof view;
      range: number;
    } | null>(null);
  const radius =
    Math.max(
      5,
      ...data
        .flatMap((p) => [Math.abs(p.x), Math.abs(p.y)])
        .map((v) => Math.ceil(v * 1.13)),
    ) / view.z;
  const range = drag.current?.range || radius;
  const sx = (x: number) => W / 2 + ((x - view.x) * W) / (2 * range),
    sy = (y: number) => H / 2 - ((y - view.y) * H) / (2 * range);
  const inv = (x: number, y: number) => ({
    x: ((x - W / 2) * 2 * range) / W + view.x,
    y: ((H / 2 - y) * 2 * range) / H + view.y,
  });
  const pos = (e: React.PointerEvent) => {
    const rect = svg.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };
  function down(e: React.PointerEvent, i: number) {
    if (!lab) return;
    const p = pos(e);
    if (mode === "add") {
      lab
        .getState()
        .load({ ...c, data: [...data, { ...inv(p.x, p.y), c: cls }] });
      return;
    }
    if (mode === "pan" || i >= 0) {
      if (i >= 0) lab.setState({ selected: i, playing: false });
      drag.current = { p, i: mode === "pan" ? -1 : i, view, range };
      svg.current?.setPointerCapture(e.pointerId);
    }
  }
  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || !lab) return;
    const p = pos(e);
    if (d.i < 0)
      setView({
        ...view,
        x: d.view.x - ((p.x - d.p.x) * 2 * range) / W,
        y: d.view.y + ((p.y - d.p.y) * 2 * range) / H,
      });
    else {
      lab.getState().load(
        {
          ...c,
          data: data.map((q, i) =>
            d.i === i ? { ...q, ...inv(p.x, p.y) } : q,
          ),
        },
        d.p.x !== Infinity,
      );
      d.p.x = Infinity;
    }
  }
  const line = (predict: (p: XY) => number, color: string, dash?: string) => (
    <polyline
      points={Array.from({ length: 161 }, (_, i) => {
        const x = (i * W) / 160;
        return x + "," + Math.max(-1e5, Math.min(1e5, sy(predict(inv(x, 0)))));
      }).join(" ")}
      strokeWidth="3"
      stroke={color}
      fill="none"
      strokeDasharray={dash}
    />
  );
  const optimum = fit(data),
    ticks = Array.from({ length: 11 }, (_, i) => i),
    vote = id === "knn" ? neighbors(data, data[selected], t.k) : [];
  const worker = useRef<Worker | null>(null),
    seq = useRef(0);
  const [heat, setHeat] = useState<string>("");
  useEffect(() => {
    if (!binary) return;
    const w = new Worker(new URL("./boundary.worker.ts", import.meta.url));
    worker.current = w;
    w.onmessage = ({ data }) => {
      if (data.seq !== seq.current) return;
      const canvas = document.createElement("canvas");
      canvas.width = 80;
      canvas.height = 48;
      const ctx = canvas.getContext("2d")!;
      data.values.forEach((p: number, i: number) => {
        ctx.fillStyle = palette[+(p >= data.threshold)];
        ctx.globalAlpha = 0.075 + 0.18 * Math.abs(p - data.threshold);
        ctx.fillRect(i % 80, Math.floor(i / 80), 1, 1);
      });
      setHeat(canvas.toDataURL());
    };
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, [binary, palette]);
  useEffect(() => {
    if (!binary) return;
    const next = ++seq.current;
    const timer = setTimeout(
      () =>
        worker.current?.postMessage({
          config: c,
          frame: f,
          range,
          x: view.x,
          y: view.y,
          seq: next,
        }),
      id === "knn" ? 45 : 0,
    );
    return () => clearTimeout(timer);
  }, [binary, c, f, range, view, id, palette]);
  function exportChart(png = false) {
    const text = new XMLSerializer().serializeToString(svg.current!);
    if (!png) return download(id + ".svg", text, "image/svg+xml");
    const image = new Image();
    image.onload = () => {
      const el = document.createElement("canvas");
      el.width = W * 2;
      el.height = H * 2;
      el.getContext("2d")!.drawImage(image, 0, 0, el.width, el.height);
      el.toBlob((blob) => {
        if (blob) download(id + ".png", blob);
      });
    };
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
  }
  return (
    <div className="scatter">
      {lab && (
        <div className="row flex-wrap tools">
          {[
            ["edit", "Select or drag", MousePointer2],
            ["add", "Add points", Plus],
            ["pan", "Pan", Move],
          ].map(([m, label, I]) => (
            <Icon
              key={String(m)}
              label={String(label)}
              aria-pressed={mode === m}
              onClick={() => setMode(String(m))}
            >
              <I />
            </Icon>
          ))}
          {mode === "add" && binary && (
            <select
              aria-label="Class to add"
              value={cls}
              onChange={(e) => setCls(+e.target.value)}
            >
              <option value="0">0</option>
              <option value="1">1</option>
            </select>
          )}
          <Icon
            label="Delete selected point"
            disabled={data.length === 1}
            onClick={() =>
              lab
                .getState()
                .load({ ...c, data: data.filter((_, i) => i !== selected) })
            }
          >
            <Trash2 />
          </Icon>
          <span className="grow" />
          <Icon
            label="Zoom in"
            onClick={() => setView({ ...view, z: Math.min(view.z * 1.25, 30) })}
          >
            <ZoomIn />
          </Icon>
          <Icon
            label="Zoom out"
            onClick={() =>
              setView({ ...view, z: Math.max(view.z / 1.25, 0.1) })
            }
          >
            <ZoomOut />
          </Icon>
          <Icon label="Fit view" onClick={() => setView({ x: 0, y: 0, z: 1 })}>
            <Scan />
          </Icon>
          <Icon label="Export SVG" onClick={() => exportChart()}>
            <Download />
          </Icon>
          <Button variant="ghost" onClick={() => exportChart(true)}>
            PNG
          </Button>
        </div>
      )}
      <svg
        viewBox={"0 0 " + W + " " + H}
        width={W}
        height={H}
        ref={svg}
        className="chart"
        role="img"
        aria-label="Model predictions and observations"
        style={{
          touchAction: lab ? "none" : "auto",
          cursor:
            mode === "add" ? "crosshair" : mode === "pan" ? "grab" : "auto",
        }}
        onPointerDown={(e) => down(e, -1)}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <rect width={W} height={H} fill={background} />
        {binary && heat && (
          <image href={heat} width={W} height={H} preserveAspectRatio="none" />
        )}
        {ticks.map((i) => {
          const x = (i * W) / 10,
            y = (i * H) / 10,
            p = inv(x, y);
          return (
            <g
              key={i}
              fontSize="12"
              fill={light ? "#4a6054" : "#b4b7b0"}
              fontFamily="monospace"
            >
              <path
                stroke={light ? "#dce3db" : "#2b3931"}
                d={"M" + x + " 0v" + H + "M0 " + y + "h" + W}
              />
              {i > 0 && i < 10 && (
                <>
                  <text x={x} y={H - 8} textAnchor="middle">
                    {+num(p.x, 2)}
                  </text>
                  <text x="6" y={y - 5}>
                    {+num(p.y, 2)}
                  </text>
                </>
              )}
            </g>
          );
        })}
        <path
          stroke={light ? "#88988b" : "#586b60"}
          d={"M" + sx(0) + " 0v" + H + "M0 " + sy(0) + "h" + W}
        />
        {reg &&
          res &&
          data.map((p, i) => (
            <line
              key={i}
              x1={sx(p.x)}
              x2={sx(p.x)}
              y1={sy(p.y)}
              y2={sy(r.predictions[i])}
              stroke={palette[1]}
              strokeDasharray="4 3"
            />
          ))}
        {reg &&
          sq &&
          data.map((p, i) => {
            const a = Math.abs(sy(p.y) - sy(r.predictions[i]));
            return (
              <rect
                key={i}
                x={sx(p.x)}
                y={Math.min(sy(p.y), sy(r.predictions[i]))}
                width={a}
                height={a}
                stroke="#ffab5288"
                fill="#ffa34d24"
              />
            );
          })}
        {reg && line(r.predict, palette[1])}
        {simple(id) &&
          best &&
          line(
            (p) => optimum.w * p.x + optimum.b,
            light ? "#273645" : "#f9efcb",
            "7 5",
          )}
        {reg &&
          previous &&
          line(
            evaluate(previous.config, current(previous)).predict,
            light ? "#6c4d94" : "#c69bff",
            "4 4",
          )}
        {pc && (
          <>
            <line
              x1={sx(pc.x - 3 * range * pc.dx)}
              y1={sy(pc.y - 3 * range * pc.dy)}
              x2={sx(pc.x + 3 * range * pc.dx)}
              y2={sy(pc.y + 3 * range * pc.dy)}
              stroke="#42e0c1"
              strokeWidth={3}
            />
            {data.map((p, i) => (
              <line
                key={i}
                stroke="#d99827"
                x1={sx(p.x)}
                y1={sy(p.y)}
                x2={sx(pc.project(p).x)}
                y2={sy(pc.project(p).y)}
              />
            ))}
          </>
        )}
        {id === "kmeans" &&
          data.map((p, i) => {
            const a = f.centers[r.predictions[i]];
            return (
              <line
                key={i}
                x1={sx(p.x)}
                y1={sy(p.y)}
                x2={sx(a.x)}
                y2={sy(a.y)}
                stroke={palette[r.predictions[i] % 6]}
                opacity=".4"
              />
            );
          })}
        {lab && (id === "knn" || id === "dbscan") && (
          <ellipse
            cx={sx(data[selected].x)}
            cy={sy(data[selected].y)}
            rx={((vote.at(-1)?.d ?? t.eps) * W) / (range * 2)}
            ry={((vote.at(-1)?.d ?? t.eps) * H) / (range * 2)}
            stroke="#ffc579"
            fill="#ffcd6211"
            strokeDasharray="5"
          />
        )}
        {data.map((p, i) => (
          <circle
            key={i}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={lab && i === selected ? 7 : 5}
            stroke={
              lab && i === selected ? (light ? "#152a22" : "white") : background
            }
            strokeWidth={2}
            fill={
              palette[
                (binary
                  ? p.c
                  : id === "kmeans" || id === "dbscan"
                    ? r.predictions[i]
                    : 0) % 6
              ] || "#8492a9"
            }
            cursor="grab"
            onPointerDown={(e) => {
              e.stopPropagation();
              down(e, i);
            }}
          >
            <title>
              {"#" +
                (i + 1) +
                " (" +
                num(p.x) +
                ", " +
                num(p.y) +
                ") · " +
                num(r.predictions[i])}
            </title>
          </circle>
        ))}
        {f.centers.map((p, i) => (
          <path
            key={i}
            stroke={light ? "#182a21" : "white"}
            strokeWidth="4"
            d={
              "M" + (sx(p.x) - 8) + " " + (sy(p.y) - 8) + "l16 16m0 -16l-16 16"
            }
          />
        ))}
      </svg>
      {lab && (
        <div className="row flex-wrap legend">
          <span>
            #{selected + 1} · ({num(data[selected].x, 2)},{" "}
            {num(data[selected].y, 2)})
          </span>
          {reg && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={res}
                  onChange={() => setRes(!res)}
                />{" "}
                Residuals
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={sq}
                  onChange={() => setSq(!sq)}
                />{" "}
                Squares
              </label>
              {simple(id) && (
                <label>
                  <input
                    type="checkbox"
                    checked={best}
                    onChange={() => setBest(!best)}
                  />{" "}
                  Best fit
                </label>
              )}
            </>
          )}
          {binary && (
            <span>
              Green = 0 · Copper = 1 · P(1) = {num(r.predictions[selected])}
            </span>
          )}
          {r.dbscan && (
            <span>
              {r.predictions[selected] < 0
                ? "Noise"
                : r.dbscan.near[selected].length >= t.min
                  ? "Core"
                  : "Border"}{" "}
              · {r.dbscan.near[selected].length} neighbors incl. self
            </span>
          )}
        </div>
      )}
    </div>
  );
}
