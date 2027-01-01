import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  registry,
  type Id,
  preset,
  train,
  tree,
  type TreeNode,
  evaluate,
  isReg,
  isClass,
} from "@/algorithms";

export function Branch({
  node,
  x = 145,
  y = 18,
  dx = 59,
  color = "var(--amber)",
}: {
  node: TreeNode;
  x?: number;
  y?: number;
  dx?: number;
  color?: string;
}) {
  return (
    <g>
      {node.children?.map((n, i) => {
        const childX = x + dx * (i ? 1 : -1);
        return (
          <g key={i}>
            <path
              d={"M" + x + " " + y + "L" + childX + " " + (y + 44)}
              stroke={color}
              strokeOpacity=".75"
              strokeWidth="1.7"
            />
            <Branch node={n} x={childX} y={y + 44} dx={dx / 2} color={color} />
          </g>
        );
      })}
      <circle
        cx={x}
        cy={y}
        r={node.children ? 8 : 7}
        stroke={color}
        strokeWidth="2"
        fill={
          node.children
            ? "var(--panel)"
            : node.probability >= 0.5
              ? color
              : "var(--layer)"
        }
      >
        <title>{node.split || node.rule}</title>
      </circle>
    </g>
  );
}

export function Preview({ id }: { id: Id }) {
  const c = preset(id),
    f = train(c, 35),
    r = evaluate(c, f),
    colors = ["var(--accent)", "var(--cyan)", "var(--green)", "var(--amber)"],
    color =
      colors[
        id === "logistic" ? 1 : id === "tree" ? 3 : id === "kmeans" ? 2 : 0
      ];
  const x = (a: number) => +(145 + a * 24).toFixed(5),
    y = (a: number) => +(67 - a * 14).toFixed(5);
  const line = Array.from({ length: 100 }, (_, i) => i / 10 - 5);
  return (
    <svg viewBox="0 0 290 134" className="preview" aria-hidden="true">
      {id === "tree" ? (
        <Branch node={tree(c.data, 2)} color={color} />
      ) : (
        <>
          {id === "logistic" && (
            <path
              stroke={color}
              strokeWidth="2.2"
              strokeDasharray="5 4"
              d={
                "M" +
                x((-4 * f.weights[1] - f.b) / f.weights[0]) +
                " 11L" +
                x((4 * f.weights[1] - f.b) / f.weights[0]) +
                " 123"
              }
            />
          )}
          {isReg(id) && (
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="2.8"
              points={line
                .map((a) => x(a) + "," + y(r.predict({ x: a, y: 0 })))
                .join(" ")}
            />
          )}
          {c.data.map((p, i) => (
            <circle
              key={i}
              cx={x(p.x)}
              cy={y(p.y)}
              r={isReg(id) ? 3.8 : 3.1}
              fill={
                isClass(id)
                  ? p.c
                    ? "var(--amber)"
                    : "var(--cyan)"
                  : id === "kmeans"
                    ? ["var(--cyan)", "var(--amber)", "var(--accent)"][
                        r.predictions[i]
                      ]
                    : color
              }
              opacity=".92"
            />
          ))}
          {f.centers.map((p, i) => (
            <path
              key={i}
              stroke="var(--ink)"
              strokeWidth="2.5"
              d={
                "M" + (x(p.x) - 5) + " " + (y(p.y) - 5) + "l10 10m0 -10l-10 10"
              }
            />
          ))}
        </>
      )}
    </svg>
  );
}

export function Cards({ items }: { items: Id[] }) {
  return (
    <div className="cards">
      {items.map((id, i) => (
        <Link key={id} href={"/learn/" + id} className={"card " + id}>
          <div className="cardTop">
            <span className="serial">
              {String(i + 1).padStart(2, "0")} · {registry[id][1]}
            </span>
            <span className="level">{registry[id][4]}</span>
          </div>
          <Preview id={id} />
          <div className="row" style={{ alignItems: "flex-start" }}>
            <div className="grow">
              <h3>{registry[id][0]}</h3>
              <p>{registry[id][3]}</p>
            </div>
            <ArrowUpRight size={18} style={{ color: "var(--muted)" }} />
          </div>
        </Link>
      ))}
    </div>
  );
}
