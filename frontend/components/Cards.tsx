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
  color = "#ffa954",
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
              strokeOpacity=".8"
              strokeWidth="1.5"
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
            ? "#422c20"
            : node.probability >= 0.5
              ? color
              : "#432f23"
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
    colors = ["#f5a524", "#46b992", "#36d6b4", "#ffa954"],
    color =
      colors[
        id === "logistic" ? 1 : id === "tree" ? 3 : id === "kmeans" ? 2 : 0
      ];
  const x = (a: number) => +(145 + a * 24).toFixed(5),
    y = (a: number) => +(67 - a * 14).toFixed(5);
  const line = Array.from({ length: 100 }, (_, i) => i / 10 - 5);
  return (
    <svg viewBox="0 0 290 134" className="preview" aria-hidden>
      {id === "tree" ? (
        <Branch node={tree(c.data, 2)} color={color} />
      ) : (
        <>
          {id === "logistic" && (
            <path
              stroke={color}
              strokeWidth="2"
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
              strokeWidth="2.6"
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
              r={isReg(id) ? 3.6 : 2.9}
              fill={
                isClass(id)
                  ? p.c
                    ? "#f8b649"
                    : "#4bc39c"
                  : id === "kmeans"
                    ? ["#31d9af", "#efb455", "#d98c7f"][r.predictions[i]]
                    : color
              }
              opacity=".9"
            />
          ))}
          {f.centers.map((p, i) => (
            <path
              key={i}
              stroke="white"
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
          <span className="serial">{String(i + 1).padStart(2, "0")}</span>
          <Preview id={id} />
          <div>
            <small>{registry[id][1]}</small>
            <h3>{registry[id][0]}</h3>
            <p>{registry[id][3]}</p>
          </div>
          <span className="level">{registry[id][4]}</span>
          <ArrowUpRight size={19} />
        </Link>
      ))}
    </div>
  );
}
