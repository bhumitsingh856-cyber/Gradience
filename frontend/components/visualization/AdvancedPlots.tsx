"use client";
import { useState } from "react";
import { generate, mean } from "@/algorithms";
import {
  fitPlane,
  principal,
  hierarchy,
  type Sample,
} from "@/algorithms/advanced";
import { Range } from "../ui/Range";
import { Button } from "../ui";
import { num } from "@/lib/local";
import { motion } from "motion/react";

export function Space({ pca }: { pca: boolean }) {
  const [angle, rotate] = useState(38),
    [noise, set] = useState(0.32),
    [w, change] = useState<Sample>([0.4, 0.25, 0]),
    [index, select] = useState(0),
    [projection, project] = useState(false);
  const points: Sample[] = generate("Gaussian", 17, 36).map(({ x, y }, i) => [
    x,
    y,
    1.1 * x - 0.65 * y + 0.3 + noise * Math.sin(i * 45),
  ]);
  const [a, b, c] = w,
    pred = (x: number, y: number) => a * x + b * y + c;
  const rad = (angle * Math.PI) / 180,
    s = Math.sin(rad),
    co = Math.cos(rad);
  function screen([x, y, z]: number[]) {
    return [300 + 48 * (x * co - y * s), 215 + 20 * (x * s + y * co) - 32 * z];
  }
  const line = (p: number[], q: number[]) =>
    "M" + screen(p).join(",") + "L" + screen(q).join(",");
  const pc = principal(points),
    [x, y, z] = points[index];
  const mse = mean(points.map(([x, y, z]) => (z - pred(x, y)) ** 2));
  const axis = (r: number) => pc.center.map((v, i) => v + r * pc.u[i]);
  return (
    <div className="split">
      <div className="stack">
        <svg
          viewBox="0 0 600 450"
          role="img"
          aria-label={
            pca
              ? "Principal direction in three dimensions"
              : "Regression plane and vertical residuals"
          }
          style={{ background: "var(--panel)" }}
        >
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path
                stroke="var(--rule)"
                d={line([-3, i, 0], [3, i, 0]) + line([i, -3, 0], [i, 3, 0])}
              />
              {!pca && (
                <path
                  stroke="var(--green)"
                  strokeWidth="1.4"
                  d={
                    line([-3, i, pred(-3, i)], [3, i, pred(3, i)]) +
                    line([i, -3, pred(i, -3)], [i, 3, pred(i, 3)])
                  }
                />
              )}
            </g>
          ))}
          {pca && (
            <path
              stroke="var(--green)"
              strokeWidth="3"
              d={line(axis(-5), axis(5))}
            />
          )}
          {["x₁", "x₂", "z"].map((label, j) => {
            const [x, y] = screen([0, 1, 2].map((i) => (i === j ? 3.6 : 0)));
            return (
              <text key={j} x={x} y={y} fill="var(--muted)">
                {label}
              </text>
            );
          })}
          {points.map((p, i) => {
            const end = pca ? pc.projected[i] : [p[0], p[1], pred(p[0], p[1])],
              [cx, cy] = screen(pca && projection ? end : p);
            return (
              <g key={i}>
                <path
                  stroke="var(--accent)"
                  opacity={index === i ? 1 : 0.55}
                  d={line(p, end)}
                />
                <motion.circle
                  animate={{ cx, cy }}
                  initial={false}
                  transition={{ duration: 0.22 }}
                  r={i === index ? 7 : 4}
                  onClick={() => select(i)}
                  fill={i === index ? "var(--accent)" : "var(--ink)"}
                />
              </g>
            );
          })}
        </svg>
        <Range
          label="Rotate view"
          value={angle}
          min={0}
          max={360}
          step={1}
          onChange={rotate}
        />
        <Range label="Noise" value={noise} min={0} max={1.5} onChange={set} />
      </div>
      <div className="stack">
        <h2>{pca ? "Project a 3D cloud" : "Multiple linear regression"}</h2>
        <Range
          label="Observation"
          value={index + 1}
          min={1}
          max={points.length}
          step={1}
          onChange={(i) => select(i - 1)}
        />
        <code>({points[index].map((v) => num(v)).join(", ")})</code>
        {pca ? (
          <>
            <p>
              Center the three columns and find the direction with greatest
              projected variance. The amber segments show the information lost
              by keeping a single coordinate.
            </p>
            <code>
              Axis · {pc.u.map((v) => num(v)).join(", ")}
              <br />
              Variance retained · {num(100 * pc.fraction)}%<br />
              Reconstruction MSE · {num(pc.loss)}
            </code>
            <Button onClick={() => project(!projection)}>
              {projection ? "Restore cloud" : "Project onto axis"}
            </Button>
            <strong>Covariance matrix</strong>
            {pc.C.map((row, i) => (
              <code key={i}>{row.map((v) => num(v, 4)).join("　")}</code>
            ))}
          </>
        ) : (
          <>
            <p>
              Each weight measures the change in the predicted height when its
              input increases by one and the other stays fixed. Minimize the
              squared vertical segments.
            </p>
            {["Weight 1", "Weight 2", "Intercept"].map((label, i) => (
              <Range
                key={i}
                label={label}
                value={w[i]}
                min={-2}
                max={2}
                onChange={(v) =>
                  change(w.map((old, j) => (j === i ? v : old)) as Sample)
                }
              />
            ))}
            <code>
              ŷ = {num(a * x)} + ({num(b * y)}) + ({num(c)}) = {num(pred(x, y))}
              <br />
              Residual · {num(z - pred(x, y))}
              <br />
              MSE · {num(mse, 5)}
            </code>
            <Button variant="primary" onClick={() => change(fitPlane(points))}>
              Fit least-squares plane
            </Button>
            <details>
              <summary>Why center both inputs?</summary>
              <p>
                The intercept derivative sets the mean residual to zero.
                Subtract each column mean and solve the two remaining equations.
                The covariance matrix of the inputs times the weights equals
                their covariances with the target. Restore the intercept by
                subtracting the weighted feature means from the target mean. If
                one feature is an exact copy of the other, only their combined
                effect is identifiable.
              </p>
            </details>
          </>
        )}
      </div>
    </div>
  );
}

export function Dendrogram() {
  const [method, choose] = useState("average"),
    [fraction, cut] = useState(0.5);
  const points = generate("Clusters", 42, 12);
  const { merges, distances, root } = hierarchy(points, method);
  const level = fraction * root.height,
    y = (h: number) => 290 - (245 * h) / root.height,
    x = (node: typeof root) =>
      mean(node.members.map((i) => 40 + 46 * root.members.indexOf(i)));
  const below = merges.filter((m) => m.height <= level);
  const labels = points.map(
    (_, i) => below.findLast((m) => m.members.includes(i))?.members[0] ?? i,
  );
  const groups = [...new Set(labels)];
  const color = (i: number) =>
    "hsl(" + groups.indexOf(labels[i]) * 137 + " 62% 55%)";
  return (
    <>
      <div className="split">
        <div className="stack">
          <h2>Agglomerative clustering</h2>
          <p>
            Begin with one leaf per observation. Join the nearest pair of groups
            and recompute distances until a single group remains. The height of
            each join is the distance at that step.
          </p>
          <select
            aria-label="Linkage"
            value={method}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="single">Single · closest pair</option>
            <option value="complete">Complete · farthest pair</option>
            <option value="average">Average · all cross-group pairs</option>
          </select>
          <Range
            label="Cut height"
            min={0}
            max={root.height}
            value={level}
            onChange={(v) => cut(v / root.height)}
          />
          <code>
            {groups.length} groups · {below.length} merges
          </code>
          <svg
            role="img"
            aria-label="Hierarchical clustering dendrogram"
            viewBox="0 0 600 340"
          >
            {merges.map((node, i) => (
              <path
                key={i}
                d={`M${x(node.left!)} ${y(node.left!.height)}V${y(node.height)}H${x(node.right!)}V${y(node.right!.height)}`}
                stroke={
                  node.height <= level ? color(node.members[0]) : "var(--muted)"
                }
                strokeWidth={2}
                fill="none"
              />
            ))}
            {root.members.map((v, i) => (
              <text
                key={v}
                x={40 + i * 46}
                y="320"
                textAnchor="middle"
                fill={color(v)}
              >
                {v + 1}
              </text>
            ))}
            <path
              d={"M10 " + y(level) + "h575"}
              stroke="var(--accent)"
              strokeDasharray="5 5"
            />
          </svg>
        </div>
        <div className="stack">
          <svg
            viewBox="-5 -5 10 10"
            style={{ background: "var(--panel)" }}
            role="img"
            aria-label="Clusters at the chosen cut"
          >
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={-p.y} fill={color(i)} r=".16" />
                <text
                  x={p.x + 0.18}
                  y={-p.y}
                  style={{ fontSize: ".31px" }}
                  fill="var(--ink)"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <p>
            Compare single and complete linkage. A chain of short gaps can
            connect distant endpoints under single linkage. Complete linkage
            bounds every within-cluster distance at the cut height.
          </p>
        </div>
      </div>
      <details>
        <summary>Pairwise Euclidean distance matrix</summary>
        <div style={{ overflow: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Row</th>
                {points.map((_, i) => (
                  <th key={i}>{i + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {distances.map((row, i) => (
                <tr key={i}>
                  <th>{i + 1}</th>
                  {row.map((v, j) => (
                    <td key={j}>{num(v, 2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
