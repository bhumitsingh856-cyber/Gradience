import {
  type Point,
  type TreeNode,
  tree,
  type Config,
  type Frame,
} from "@/algorithms";
import { num } from "@/lib/local";
export function Sigmoid({ p, f, t }: { p: Point; f: Frame; t: number }) {
  const z = f.weights[0] * p.x + f.weights[1] * p.y + f.b;
  const sig = (v: number) => 1 / (1 + Math.exp(-v));
  const h = (v: number) => 130 - 115 * v;
  return (
    <>
      <p>
        The score z = w₁x + w₂y + b is {num(z)}. The sigmoid converts it to a
        probability. The dashed line is the classification threshold.
      </p>
      <svg
        viewBox="0 0 460 158"
        role="img"
        aria-label="Sigmoid of the linear score"
        style={{ maxHeight: 220 }}
      >
        <path stroke="var(--border)" d="M36 15v115h410M241 15v115" />
        <path
          d={"M36 " + h(t) + "h410"}
          stroke="#ffac63"
          strokeDasharray="5 3"
        />
        <polyline
          fill="none"
          stroke="#46b992"
          strokeWidth={3}
          points={Array.from(
            { length: 101 },
            (_, i) => 36 + 4.1 * i + "," + h(sig(-8 + i * 0.16)),
          ).join(" ")}
        />
        {Math.abs(z) <= 8 && (
          <circle
            cx={241 + (205 * z) / 8}
            cy={h(sig(z))}
            r={6}
            fill="#fdb25b"
          />
        )}
        <g fontSize="12" fill="var(--muted)">
          <text x="15" y="18">
            1
          </text>
          <text x="15" y="131">
            0
          </text>
          <text x="30" y="150">
            −8
          </text>
          <text x="238" y="150">
            0
          </text>
          <text x="440" y="150">
            8
          </text>
        </g>
      </svg>
      <code>
        1 / (1 + exp(−z)) = {num(sig(z))} → class {+(sig(z) >= t)}
      </code>
    </>
  );
}
function Node({
  node,
  p,
  active,
}: {
  node: TreeNode;
  p: Point;
  active: boolean;
}) {
  const left = node.chooseLeft?.(p);
  return (
    <div
      style={{
        padding: "5px 0 4px 12px",
        borderLeft: "2px solid " + (active ? "var(--accent)" : "var(--border)"),
      }}
    >
      <strong style={{ color: active ? "var(--accent)" : "var(--muted)" }}>
        {node.split || node.rule}
      </strong>
      {node.children?.map((child, i) => (
        <div key={i}>
          <span className="muted">{i ? "No" : "Yes"}</span>
          <Node
            node={child}
            p={p}
            active={active && (i === 0 ? left === true : left === false)}
          />
        </div>
      ))}
    </div>
  );
}
export function DecisionPath({ c, p }: { c: Config; p: Point }) {
  return (
    <>
      <p>
        Follow the highlighted branches from the root to the leaf for the
        selected observation. Each split minimizes weighted Gini impurity.
      </p>
      <div className="tableScroll">
        <Node node={tree(c.data, c.params.depth)} p={p} active />
      </div>
    </>
  );
}
