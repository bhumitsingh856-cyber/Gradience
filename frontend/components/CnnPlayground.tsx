"use client";
import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

const patterns: Record<string, number[][]> = {
  "Digit 3": [
    [0, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  "Vertical Bar": [
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
  ],
  "Diagonal Edge": [
    [1, 1, 1, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 0, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 1],
  ],
};

const kernels: Record<string, number[][]> = {
  "Vertical Edge": [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  "Horizontal Edge": [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ],
  "Diagonal": [
    [0, 1, 2],
    [-1, 0, 1],
    [-2, -1, 0],
  ],
  "Sharpen": [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
};

export function CnnPlayground() {
  const [patternName, setPatternName] = useState("Digit 3");
  const [grid, setGrid] = useState<number[][]>(() =>
    patterns["Digit 3"].map((r) => [...r]),
  );
  const [kernelName, setKernelName] = useState("Vertical Edge");
  const [kernel, setKernel] = useState<number[][]>(() =>
    kernels["Vertical Edge"].map((r) => [...r]),
  );
  const [stride, setStride] = useState(1);
  const [padding, setPadding] = useState(0);
  const [pool, setPool] = useState<"none" | "max" | "avg">("max");

  const { convMap, poolMap, maxAbs } = useMemo(() => {
    const H = grid.length;
    const W = grid[0].length;
    const K = 3;
    const padded = Array.from({ length: H + 2 * padding }, (_, r) =>
      Array.from({ length: W + 2 * padding }, (_, c) => {
        const rr = r - padding;
        const cc = c - padding;
        return rr >= 0 && rr < H && cc >= 0 && cc < W ? grid[rr][cc] : 0;
      }),
    );
    const outH = Math.floor((H + 2 * padding - K) / stride) + 1;
    const outW = Math.floor((W + 2 * padding - K) / stride) + 1;
    const conv: number[][] = [];
    let peak = 0.001;
    for (let r = 0; r < outH; r++) {
      const row: number[] = [];
      for (let c = 0; c < outW; c++) {
        let sum = 0;
        for (let kr = 0; kr < K; kr++) {
          for (let kc = 0; kc < K; kc++) {
            sum += padded[r * stride + kr][c * stride + kc] * kernel[kr][kc];
          }
        }
        peak = Math.max(peak, Math.abs(sum));
        row.push(sum);
      }
      conv.push(row);
    }

    if (pool === "none" || conv.length < 2) {
      return { convMap: conv, poolMap: null, maxAbs: peak };
    }
    const pH = Math.floor(conv.length / 2);
    const pW = Math.floor(conv[0].length / 2);
    const pooled: number[][] = [];
    for (let r = 0; r < pH; r++) {
      const row: number[] = [];
      for (let c = 0; c < pW; c++) {
        const vals = [
          conv[r * 2][c * 2],
          conv[r * 2][c * 2 + 1],
          conv[r * 2 + 1][c * 2],
          conv[r * 2 + 1][c * 2 + 1],
        ];
        row.push(
          pool === "max"
            ? Math.max(...vals)
            : vals.reduce((a, b) => a + b, 0) / 4,
        );
      }
      pooled.push(row);
    }
    return { convMap: conv, poolMap: pooled, maxAbs: peak };
  }, [grid, kernel, stride, padding, pool]);

  const cellBg = (val: number) => {
    const ratio = Math.min(1, Math.abs(val) / maxAbs);
    if (val > 0) return `rgba(56, 189, 216, ${0.15 + 0.72 * ratio})`;
    if (val < 0) return `rgba(255, 183, 94, ${0.15 + 0.72 * ratio})`;
    return "var(--bg-elevated)";
  };

  return (
    <section className="box stack cnnLab" aria-label="Interactive CNN Playground">
      <div className="sectionhead">
        <div>
          <span className="eyebrow">CNN Interactive Explorer</span>
          <h3 style={{ marginTop: "4px" }}>
            Inspect Convolution, Stride, Padding &amp; Pooling Live
          </h3>
        </div>
        <button
          type="button"
          className="btn outlineBtn"
          onClick={() => {
            setGrid(patterns[patternName].map((r) => [...r]));
            setKernel(kernels[kernelName].map((r) => [...r]));
          }}
        >
          <RotateCcw size={15} /> Reset
        </button>
      </div>
      <p style={{ margin: 0, fontSize: "14px" }}>
        Objective: Click pixels in the 8×8 input or edit the 3×3 filter weights to observe how feature maps respond to vertical, horizontal, and diagonal edges, and how stride/padding alter output dimensions.
      </p>

      <div className="row flex-wrap" style={{ gap: "12px" }}>
        <label className="row" style={{ gap: "6px", fontSize: "13px" }}>
          Input
          <select
            value={patternName}
            onChange={(e) => {
              const name = e.target.value;
              setPatternName(name);
              setGrid(patterns[name].map((r) => [...r]));
            }}
          >
            {Object.keys(patterns).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className="row" style={{ gap: "6px", fontSize: "13px" }}>
          Filter
          <select
            value={kernelName}
            onChange={(e) => {
              const name = e.target.value;
              setKernelName(name);
              setKernel(kernels[name].map((r) => [...r]));
            }}
          >
            {Object.keys(kernels).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className="row" style={{ gap: "6px", fontSize: "13px" }}>
          Stride
          <select value={stride} onChange={(e) => setStride(+e.target.value)}>
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
        </label>
        <label className="row" style={{ gap: "6px", fontSize: "13px" }}>
          Padding
          <select value={padding} onChange={(e) => setPadding(+e.target.value)}>
            <option value={0}>0 (Valid)</option>
            <option value={1}>1 (Same)</option>
          </select>
        </label>
        <label className="row" style={{ gap: "6px", fontSize: "13px" }}>
          Pooling
          <select
            value={pool}
            onChange={(e) =>
              setPool(e.target.value as "none" | "max" | "avg")
            }
          >
            <option value="none">None</option>
            <option value="max">2×2 MaxPool</option>
            <option value="avg">2×2 AvgPool</option>
          </select>
        </label>
      </div>

      <div className="cnnGridRow">
        <div className="cnnPanel">
          <small className="eyebrow">Input (8×8 · click to toggle)</small>
          <div
            className="cnnMatrix"
            style={{ gridTemplateColumns: `repeat(8, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((val, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  aria-label={`Input pixel ${r + 1},${c + 1}: ${val}`}
                  className="cnnCell"
                  style={{
                    background: val ? "var(--accent-btn)" : "var(--bg-elevated)",
                    color: val ? "#fff" : "var(--muted)",
                  }}
                  onClick={() =>
                    setGrid((g) =>
                      g.map((rr, ri) =>
                        ri === r
                          ? rr.map((cc, ci) => (ci === c ? 1 - cc : cc))
                          : rr,
                      ),
                    )
                  }
                >
                  {val}
                </button>
              )),
            )}
          </div>
        </div>

        <div className="cnnPanel">
          <small className="eyebrow">Kernel (3×3 weights)</small>
          <div
            className="cnnMatrix"
            style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
          >
            {kernel.map((row, r) =>
              row.map((val, c) => (
                <input
                  key={`${r}-${c}`}
                  type="number"
                  aria-label={`Kernel ${r + 1},${c + 1}`}
                  value={val}
                  className="cnnKernelInput"
                  onChange={(e) => {
                    const next = Number(e.target.value) || 0;
                    setKernel((k) =>
                      k.map((rr, ri) =>
                        ri === r
                          ? rr.map((cc, ci) => (ci === c ? next : cc))
                          : rr,
                      ),
                    );
                  }}
                />
              )),
            )}
          </div>
        </div>

        <div className="cnnPanel">
          <small className="eyebrow">
            Feature Map ({convMap.length}×{convMap[0]?.length || 0})
          </small>
          <div
            className="cnnMatrix"
            style={{
              gridTemplateColumns: `repeat(${convMap[0]?.length || 1}, minmax(0, 1fr))`,
            }}
          >
            {convMap.map((row, r) =>
              row.map((val, c) => (
                <span
                  key={`${r}-${c}`}
                  className="cnnCell"
                  style={{
                    background: cellBg(val),
                    color: Math.abs(val) / maxAbs > 0.35 ? "#0b0d17" : "var(--ink)",
                  }}
                  title={`(${r}, ${c}) = ${val}`}
                >
                  {Number.isInteger(val) ? val : val.toFixed(1)}
                </span>
              )),
            )}
          </div>
        </div>

        {poolMap && (
          <div className="cnnPanel">
            <small className="eyebrow">
              {pool === "max" ? "MaxPool" : "AvgPool"} ({poolMap.length}×
              {poolMap[0]?.length || 0})
            </small>
            <div
              className="cnnMatrix"
              style={{
                gridTemplateColumns: `repeat(${poolMap[0]?.length || 1}, minmax(0, 1fr))`,
              }}
            >
              {poolMap.map((row, r) =>
                row.map((val, c) => (
                  <span
                    key={`${r}-${c}`}
                    className="cnnCell"
                    style={{
                      background: cellBg(val),
                      color: Math.abs(val) / maxAbs > 0.35 ? "#0b0d17" : "var(--ink)",
                    }}
                  >
                    {Number.isInteger(val) ? val : val.toFixed(1)}
                  </span>
                )),
              )}
            </div>
          </div>
        )}
      </div>

      <code style={{ fontSize: "12.5px" }}>
        Output size = ⌊(8 + 2×{padding} − 3) / {stride}⌋ + 1 = {convMap.length}×
        {convMap[0]?.length || 0}
        {poolMap
          ? ` → 2×2 ${pool} pool → ${poolMap.length}×${poolMap[0]?.length || 0}`
          : ""}{" "}
        · Cyan = positive response, Amber = negative response
      </code>
    </section>
  );
}
