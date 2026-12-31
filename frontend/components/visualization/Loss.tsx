"use client";
import { useMemo } from "react";
import { contours } from "d3-contour";
import { linearStats, fit } from "@/algorithms";
import { type Run, current } from "@/store";
import { num } from "@/lib/local";
export function History({ run }: { run: Run }) {
  const { history: h, cursor: i } = run,
    lo = Math.min(...h.map((f) => f.loss)),
    hi = Math.max(...h.map((f) => f.loss));
  const coords = (j: number) => [
    6 + (j * 586) / Math.max(1, h.length - 1),
    6 + (75 * (hi - h[j].loss)) / (hi - lo || 1),
  ];
  return (
    <div className="box">
      <div className="sectionhead">
        <strong>Loss history</strong>
        <code>{num(current(run).loss)}</code>
      </div>
      <svg
        viewBox="0 0 600 90"
        width="100%"
        role="img"
        aria-label="Loss over iterations"
      >
        <path d="M6 6h586M6 43h586M6 81h586" stroke="var(--border)" />
        <polyline
          stroke="var(--green)"
          strokeWidth="2.4"
          fill="none"
          points={h.map((_, j) => coords(j).join(",")).join(" ")}
        />
        <circle cx={coords(i)[0]} cy={coords(i)[1]} r={5} fill="var(--copper)">
          <title>
            Step {i} · loss {num(h[i].loss)}
          </title>
        </circle>
      </svg>
      <div className="sectionhead muted">
        Step 0<span>{h.length - 1} iterations</span>
      </div>
    </div>
  );
}
export function useGrid(run: Run) {
  const {
      config: { data },
      history,
    } = run,
    goal = fit(data);
  const rw =
      Math.max(1, ...history.map((f) => Math.abs(f.weights[0] - goal.w))) * 1.2,
    rb = Math.max(1, ...history.map((f) => Math.abs(f.b - goal.b))) * 1.2;
  return useMemo(() => {
    const N = 60,
      values = Array.from(
        { length: N * N },
        (_, i) =>
          linearStats(
            data,
            goal.w + rw * ((2 * (i % N)) / (N - 1) - 1),
            goal.b + rb * (1 - (2 * Math.floor(i / N)) / (N - 1)),
          ).loss,
      ),
      high = Math.max(...values),
      low = Math.min(...values);
    return {
      N,
      values,
      high,
      low,
      goal,
      rw,
      rb,
      coord: (w: number, b: number) => [(w - goal.w) / rw, (goal.b - b) / rb],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, goal.w, goal.b, rw, rb]);
}
export function Contour({ run }: { run: Run }) {
  const { N, values, high, low, coord, goal, rw, rb } = useGrid(run);
  const lines = useMemo(
    () =>
      contours()
        .size([N, N])
        .thresholds(
          Array.from(
            { length: 19 },
            (_, i) => low + (high - low) * ((i + 1) / 20) ** 2,
          ),
        )(values),
    [values, low, high, N],
  );
  const path = run.history
    .slice(0, run.cursor + 1)
    .map((f) => coord(f.weights[0], f.b).map((a) => 30 + a * 29.5));
  return (
    <div>
      <svg
        viewBox="0 0 60 60"
        role="img"
        aria-label="Loss contours and optimization path"
        style={{ maxHeight: 385, width: "100%", background: "var(--panel)" }}
      >
        {lines.map((c, i) => (
          <path
            key={i}
            d={c.coordinates
              .flatMap((poly) =>
                poly.map(
                  (ring) => "M" + ring.map((p) => p.join(",")).join("L") + "Z",
                ),
              )
              .join("")}
            fill={"hsl(" + (193 + i * 4) + " 80% 45% / .14)"}
            stroke="#639bef"
            strokeWidth=".11"
            fillRule="evenodd"
          >
            <title>Loss {num(c.value)}</title>
          </path>
        ))}
        <polyline
          points={path.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="var(--copper)"
          strokeWidth=".4"
        />
        <circle
          cx={path.at(-1)![0]}
          cy={path.at(-1)![1]}
          r=".8"
          fill="var(--ink)"
        />
      </svg>
      <p>
        Weight → {num(goal.w - rw)} to {num(goal.w + rw)} · Bias ↑{" "}
        {num(goal.b - rb)} to {num(goal.b + rb)}
      </p>
    </div>
  );
}
