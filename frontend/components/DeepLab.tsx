"use client";
import { useEffect, useState } from "react";
import {
  simulate,
  fmt,
  controls,
  activations,
  type Frame,
} from "@/algorithms/deep";
import { SignalPath } from "./SignalPath";
import { Range } from "./ui/Range";
const knobs: Record<
  string,
  [string, number, number, number, number, string[]?]
> = {
  network: ["First input", -3, 3, 0.1, 1, activations],
  tensor: [
    "Broadcast offset",
    0,
    5,
    1,
    2,
    ["Reshape", "Transpose", "Broadcast", "Flip"],
  ],
  matrix: ["First weight", 0, 8, 1, 4],
  graph: ["Input", -4, 4, 0.1, 2],
  activation: ["Starting input", -4, 0, 0.1, -2, activations],
  softmax: ["Temperature", 0.2, 4, 0.1, 1],
  attention: ["Match score", 0, 5, 0.1, 2, ["Full attention", "Causal mask"]],
  loss: ["Initial miss", 0, 6, 0.1, 3],
  prob: ["Initial probability", 0.01, 0.99, 0.01, 0.5],
  batch: ["Batch size", 1, 12, 1, 4],
  optim: [
    "Learning rate",
    0.01,
    1.1,
    0.01,
    0.1,
    ["Constant", "Warmup and decay"],
  ],
  saddle: ["Fixed x", -2, 2, 0.1, 0],
  flow: ["Local derivative", 0.1, 2, 0.1, 0.8],
  curve: ["Penalty center", 1, 10, 1, 4],
  dropout: ["Drop probability", 0, 0.9, 0.1, 0.5],
  norm: ["First value", 0, 12, 1, 1, ["Batch", "Layer", "Group"]],
  conv: ["Stride", 1, 2, 1, 1, ["Vertical edges", "Horizontal edges"]],
  pool: ["Stride", 1, 2, 1, 2, ["Max", "Average"]],
  rnn: ["Retention", 0, 1, 0.05, 0.8],
  latent: ["Center", 0, 6, 0.1, 3],
  gan: ["Learning rate", 0.1, 1, 0.1, 0.5],
  noise: ["Noise estimate error", -1, 1, 0.05, 0.15],
};
const colors = [
  "var(--cyan)",
  "var(--accent)",
  "var(--amber)",
  "var(--green)",
  "#fb7185",
  "#a78bfa",
  "#38bdf8",
];
function Plot({ f }: { f: Frame }) {
  const { layers, links, lines, active } = f;
  if (layers) {
    const x = (i: number) => 35 + (410 * i) / (layers.length - 1),
      y = (i: number, j: number) => 18 + (180 * (j + 0.5)) / layers[i].length;
    return (
      <svg viewBox="0 0 480 216" role="img" aria-label={f.caption}>
        {layers.slice(1).map((row, i) =>
          row.map((_, j) =>
            layers[i].map((_, h) => {
              const weight = links?.[i][j][h] ?? 1;
              return (
                <line
                  key={i + "-" + j + "-" + h}
                  x1={x(i)}
                  y1={y(i, h)}
                  x2={x(i + 1)}
                  y2={y(i + 1, j)}
                  stroke={colors[+(weight < 0)]}
                  strokeWidth={0.7 + Math.abs(weight) * 3}
                  opacity={active === i + 1 || active === i ? 0.95 : 0.25}
                />
              );
            }),
          ),
        )}
        {layers.map((row, i) =>
          row.map((v, j) => (
            <g key={i + "-" + j}>
              <circle
                cx={x(i)}
                cy={y(i, j)}
                r={17}
                fill="var(--layer)"
                stroke={active === i ? colors[1] : colors[0]}
                strokeWidth={active === i ? 3 : 1}
              />
              <text
                x={x(i)}
                y={y(i, j) + 4}
                fill="currentColor"
                textAnchor="middle"
                fontSize="10"
              >
                {+v.toFixed(2)}
              </text>
            </g>
          )),
        )}
      </svg>
    );
  }
  if (!lines) return null;
  const min = Math.min(0, ...lines.flat()),
    max = Math.max(0.001, ...lines.flat()),
    x = (i: number) => 15 + (450 * i) / (lines[0].length - 1),
    y = (v: number) => 150 - (135 * (v - min)) / (max - min);
  return (
    <svg viewBox="0 0 480 170" role="img" aria-label={f.caption}>
      <path d={"M15 " + y(0) + " H465"} stroke="currentColor" opacity=".3" />
      {lines.map((a, i) => (
        <polyline
          key={i}
          points={a.map((v, j) => x(j) + "," + y(v)).join(" ")}
          stroke={colors[i]}
          strokeWidth="2.5"
          fill="none"
        />
      ))}
      {active !== undefined && (
        <>
          <path
            d={"M" + x(active) + " 8 V155"}
            stroke="currentColor"
            strokeDasharray="3 4"
          />
          {lines.map((a, i) => (
            <circle
              key={i}
              cx={x(active)}
              cy={y(a[active])}
              r="5"
              fill={colors[i]}
            >
              <title>
                Step {active} · {fmt(a[active])}
              </title>
            </circle>
          ))}
        </>
      )}
    </svg>
  );
}
export default function DeepLab({ sim, id }: { sim: string; id: string }) {
  const custom = controls[sim];
  const [label, min, max, step, initial] = custom ?? knobs[sim];
  const modes = knobs[sim]?.[5];
  const [speed, pace] = useState(1000);
  const [v, setV] = useState(initial),
    [mode, setMode] = useState(id === "shapes" || id === "relu" ? 1 : 0),
    [width, setW] = useState(3),
    [depth, setD] = useState(2),
    [k, set] = useState(0),
    [playing, play] = useState(false);
  const limit = custom
    ? custom[5]
    : sim === "conv" || sim === "pool"
      ? v === 1
        ? 8
        : 3
      : sim === "network"
        ? 2 * (depth + 1)
        : sim === "activation"
          ? 16
          : ["matrix", "tensor", "rnn", "loss", "prob"].includes(sim)
            ? 5
            : sim === "curve"
              ? 11
              : sim === "attention"
                ? 2
                : sim === "softmax"
                  ? 3
                  : sim === "norm"
                    ? 7
                    : 24;
  const f = simulate(sim, k, v, mode, width, depth);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (k >= limit) play(false);
      else set(k + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [k, playing, limit, speed]);
  const scale = Math.max(0.001, ...f.values.map(Math.abs));
  let pos = 0;
  return (
    <figure
      className="mini dlLab"
      data-animation={sim}
      data-experiment={JSON.stringify({
        sim,
        lesson: id,
        stage: f.trace?.[k]?.slice(0, 2),
        grid: f.grid,
        tokens: f.tokens,
        step: k,
        [label]: v,
        mode: modes?.[mode],
        width: sim === "network" ? width : undefined,
        depth: sim === "network" ? depth : undefined,
        outputs: f.values,
        description: f.caption,
      })}
    >
      <small>
        Teaching simulation · step {k} / {limit}
      </small>
      {modes && (
        <label>
          Rule{" "}
          <select value={mode} onChange={(e) => setMode(+e.target.value)}>
            {modes.map((a, i) => (
              <option key={a} value={i}>
                {a}
              </option>
            ))}
          </select>
        </label>
      )}
      {(sim !== "tensor" || mode === 2) && (
        <Range
          label={label}
          value={v}
          onChange={(n) => {
            if (sim === "conv" || sim === "pool") set(0);
            setV(step === 1 ? Math.round(n) : n);
          }}
          min={min}
          max={max}
          step={step}
        />
      )}
      {sim === "network" && (
        <>
          <Range
            label="Hidden layers"
            value={depth}
            min={1}
            max={4}
            step={1}
            onChange={(n) => {
              setD(n);
              set(0);
            }}
          />
          <Range
            label="Units per layer"
            value={width}
            min={1}
            max={5}
            step={1}
            onChange={setW}
          />
        </>
      )}
      <div className="row flex-wrap">
        {["Reset", "Back", playing ? "Pause" : "Play", "Step"].map((s, i) => (
          <button
            key={i}
            className="btn outlineBtn"
            onClick={() => {
              play(i === 2 && !playing);
              set(
                i === 0
                  ? 0
                  : i === 1
                    ? Math.max(0, k - 1)
                    : i === 3
                      ? (k + 1) % (limit + 1)
                      : k === limit
                        ? 0
                        : k,
              );
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <label className="dlSpeed">
        Playback{" "}
        <select value={speed} onChange={(e) => pace(+e.target.value)}>
          <option value={1800}>Slow</option>
          <option value={1000}>Normal</option>
          <option value={500}>Fast</option>
        </select>
      </label>
      <SignalPath sim={sim} f={f} />
      {f.trace && (
        <div className="traceSteps" aria-label="Calculation steps">
          {f.trace.map(([name, expression, value], j) => (
            <button
              key={name}
              aria-current={j === f.cursor ? "step" : undefined}
              onClick={() => {
                set(j);
                play(false);
              }}
            >
              <strong>
                {j + 1} · {name}
              </strong>
              <span>{expression}</span>
              <code>{j <= k ? fmt(value) : "?"}</code>
            </button>
          ))}
        </div>
      )}
      {f.tokens && (
        <div className="dlWords">
          {f.tokens.map((word, i) => (
            <span key={i} data-selected={f.cursorToken === i}>
              {word}
            </span>
          ))}
        </div>
      )}
      {f.tiles && (
        <div className="dlTiles">
          <svg
            viewBox="0 0 300 130"
            role="img"
            aria-label="Stacked feature maps"
          >
            {Array.from({ length: Math.min(8, f.tiles[1]) }, (_, j) => (
              <rect
                key={j}
                width={Math.min(95, 10 + f.tiles![0] * 2)}
                height={Math.min(95, 10 + f.tiles![0] * 2)}
                x={75 + j * 7}
                y={5 + j * 4}
                fill="var(--layer)"
                stroke="var(--green)"
              />
            ))}
          </svg>
          <span>
            {f.tiles[0]} × {f.tiles[0]} · {f.tiles[1]} channels (up to eight
            shown)
          </span>
        </div>
      )}
      <Plot f={f} />
      {f.lines && custom && f.lines[0].length === 13 && !f.trace && (
        <small>Update 0 → 12　·　Weight　·　Horizontal line at zero</small>
      )}
      {f.lines && !custom && (
        <small>
          {
            (
              {
                optim: "Weight by update · colors match the losses below",
                flow: "Log magnitude by layer · plain and residual",
                rnn: "Hidden state by time · RNN, LSTM and GRU",
                curve: "Loss by epoch · training and validation",
                noise: "Clean, corrupted and reconstructed values by position",
                activation: "Output over inputs from −4 to 4",
                saddle: "Height over y from −2 to 2",
                latent: "Reconstruction error across the latent coordinate",
              } as Record<string, string>
            )[sim]
          }
        </small>
      )}
      {f.grid && (
        <div>
          {f.grid.map((row, i) => (
            <div key={i} className="dlCells" data-row={i}>
              {row.map((a, j) => (
                <span key={j} data-hot={f.hot?.includes(pos++)}>
                  {fmt(a)}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
      {!f.trace &&
        f.labels.map((name, i) => (
          <div className="bar" key={name}>
            <span>{name}</span>
            <div>
              <i
                style={{
                  background: colors[i % 7],
                  width: (100 * Math.abs(f.values[i])) / scale + "%",
                }}
              />
            </div>
            <code>{fmt(f.values[i])}</code>
          </div>
        ))}
      <figcaption aria-live={playing ? "off" : "polite"}>
        {f.caption}
      </figcaption>
    </figure>
  );
}
