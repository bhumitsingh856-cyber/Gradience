import { type Run, current } from "@/store";
import { evaluate, train, isClass, isReg, mean } from "@/algorithms";
import { roc, silhouette } from "@/algorithms/diagnostics";
import { num } from "@/lib/local";
import { useMemo } from "react";
type Pair = [number, number];
function Curve({
  title,
  points,
  mark,
}: {
  title: string;
  points: Pair[];
  mark?: Pair;
}) {
  return (
    <div className="stack">
      <strong>{title}</strong>
      <svg viewBox="0 0 320 174" role="img" aria-label={title}>
        <path
          stroke="var(--border)"
          d="M10 5H310V165H10ZM10 85H310M160 5V165"
          fill="none"
        />
        <polyline
          stroke="#46b992"
          strokeWidth={2.2}
          fill="none"
          points={points
            .map(([x, y]) => 10 + 300 * x + "," + (165 - 160 * y))
            .join(" ")}
        />
        {points.map(([x, y], i) => (
          <circle
            key={i}
            cx={10 + x * 300}
            cy={165 - 160 * y}
            r="2.6"
            fill="#7ca6ff"
          >
            <title>
              {num(x)}, {num(y)}
            </title>
          </circle>
        ))}
        {mark && (
          <circle
            cx={10 + mark[0] * 300}
            cy={165 - 160 * mark[1]}
            fill="#ffa856"
            r={5}
          />
        )}
      </svg>
    </div>
  );
}
export function Diagnostics({ run }: { run: Run }) {
  const { config: c } = run,
    f = current(run),
    r = evaluate(c, f),
    { data } = c;
  const elbow = useMemo(
    () =>
      c.id === "kmeans"
        ? Array.from(
            { length: Math.min(8, data.length) },
            (_, i) =>
              train({ ...c, params: { ...c.params, k: i + 1 } }, 20).loss,
          )
        : [],
    [c, data],
  );
  if (isClass(c.id)) {
    const values = roc(data, r.predictions),
      m = r.metrics;
    return (
      <div className="stack">
        <h3>Active confusion matrix</h3>
        <table>
          <thead>
            <tr>
              <th>Actual ↓</th>
              <th>Predicted 0</th>
              <th>Predicted 1</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>0</th>
              <td>TN · {m.TN}</td>
              <td>FP · {m.FP}</td>
            </tr>
            <tr>
              <th>1</th>
              <td>FN · {m.FN}</td>
              <td>TP · {m.TP}</td>
            </tr>
          </tbody>
        </table>
        {values ? (
          <>
            <div className="split">
              <Curve
                title={"ROC · AUC " + num(values.auc)}
                points={values.path.map((v) => [v.x, v.y])}
                mark={[m.FP / (m.FP + m.TN), m.Recall]}
              />
              <Curve
                title="Precision vs recall"
                points={values.path.map((v) => [v.y, v.precision])}
                mark={[m.Recall, m.Precision]}
              />
            </div>
            <p>
              Axes run from 0 to 1. ROC plots recall against false positive
              rate. Amber marks the active threshold. Sweeping thresholds traces
              the blue curves. Scores here use training observations.
            </p>
          </>
        ) : (
          <p>Add both classes to inspect ranking quality.</p>
        )}
      </div>
    );
  }
  if (isReg(c.id)) {
    const errors = data
      .map((p, i) => ({ index: i + 1, x: p.x, error: p.y - r.predictions[i] }))
      .sort((a, b) => Math.abs(b.error) - Math.abs(a.error));
    const worst = errors[0],
      max = Math.max(1e-10, Math.abs(worst.error)),
      xs = data.map((p) => p.x),
      min = Math.min(...xs),
      span = Math.max(...xs) - min || 1;
    return (
      <div className="stack">
        <h3>Residuals against input</h3>
        <svg
          viewBox="0 0 600 160"
          style={{ maxHeight: 210 }}
          role="img"
          aria-label="Signed residual plot"
        >
          <path stroke="var(--muted)" strokeDasharray="5 4" d="M10 80H590" />
          {errors.map((p) => (
            <circle
              key={p.index}
              cx={10 + ((p.x - min) * 580) / span}
              cy={80 - (70 * p.error) / max}
              r={4}
              fill={p.error < 0 ? "#ffb35f" : "#46b992"}
            >
              <title>
                #{p.index} · {num(p.error)}
              </title>
            </circle>
          ))}
        </svg>
        <p>
          The dashed line is zero. Green means the model predicted too little,
          amber too much. Average signed residual is{" "}
          {num(mean(errors.map((p) => p.error)))}. Observation {worst.index} has
          the largest absolute miss at {num(Math.abs(worst.error))}. A U-shaped
          pattern suggests a missing nonlinear term.
        </p>
      </div>
    );
  }
  if (c.id === "kmeans" && elbow.length > 1)
    return (
      <div className="stack">
        <h3>Silhouette · {num(silhouette(data, r.predictions))}</h3>
        <p>
          Near 1 means groups are well separated. Near 0 means neighborhoods
          overlap. The score needs at least two groups and fewer groups than
          observations.
        </p>
        <Curve
          title="Elbow method · inertia by cluster count"
          points={elbow.map((v, i) => [
            i / (elbow.length - 1),
            v / (elbow[0] || 1),
          ])}
        />
        <code>
          {elbow.map((v, i) => "k=" + (i + 1) + " · " + num(v)).join("\n")}
        </code>
        <p>
          Refit the same points for 20 steps per k. The elbow is where another
          group starts to buy little improvement. Inertia is scaled by the
          one-center loss for plotting.
        </p>
      </div>
    );
  return null;
}
