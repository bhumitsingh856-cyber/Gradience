"use client";
import Link from "next/link";
import { useLocal } from "@/lib/local";
import { ids, registry } from "@/algorithms";
import { deep } from "@/content/deep/path";
import { course } from "@/content/fundamentals/course";
export function Resume() {
  const href = useLocal("lastLesson");
  const label =
    deep.find((l) => href === "/deep/" + l.id)?.title ||
    course.find((l) => href === "/course/" + l.id)?.title;
  const id = ids.find((id) => href === "/learn/" + id);
  return label || id ? (
    <Link className="link mt-4" href={href}>
      Resume · {label || (id && registry[id][0])} →
    </Link>
  ) : null;
}
function Diagram({ network }: { network: boolean }) {
  const layers = [[25, 55, 85], [10, 40, 70, 100], [25, 55, 85], [55]];
  return (
    <svg viewBox="0 0 184 110" aria-hidden="true">
      {network ? (
        layers.map((ys, i) => (
          <g key={i}>
            {ys.map((y) => (
              <g key={y}>
                {layers[i + 1]?.map((v) => (
                  <line
                    key={v}
                    x1={16 + i * 50}
                    x2={66 + i * 50}
                    y1={y}
                    y2={v}
                    stroke={
                      (y === 55 && v === 40) || (v === 55 && y === 40)
                        ? "var(--copper)"
                        : "var(--rule)"
                    }
                  />
                ))}
              </g>
            ))}
          </g>
        ))
      ) : (
        <>
          {[-30, -15, 0, 15, 30].map((v) => (
            <path
              key={v}
              d="M10 88 C110 100 60 5 175 19"
              transform={"translate(0 " + v + ")"}
              fill="none"
              stroke={v ? "var(--border)" : "var(--copper)"}
              strokeWidth={v ? 1 : 2}
            />
          ))}
          {Array.from({ length: 32 }, (_, i) => {
            const x = 12 + ((i * 47) % 155),
              y = 9 + ((i * 29) % 90);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="3"
                fill={
                  y < 54 - 35 * Math.tanh((x - 90) / 30)
                    ? "var(--accent)"
                    : "var(--copper)"
                }
              />
            );
          })}
        </>
      )}
      {network &&
        layers.map((ys, i) =>
          ys.map((y) => (
            <circle
              key={i + "-" + y}
              cx={16 + i * 50}
              cy={y}
              r={6}
              stroke="var(--accent)"
              fill={i === 3 ? "var(--copper)" : "var(--panel)"}
              strokeWidth="2"
            />
          )),
        )}
    </svg>
  );
}
export function Tracks() {
  const marks = [useLocal("course"), useLocal("deep")];
  return (
    <section className="wrap atlases" aria-label="Learning tracks">
      {[course, deep].map((path, i) => (
        <Link key={i} href={i ? "/deep" : "/roadmap"}>
          <div>
            <small>
              Track 0{i + 1}　/　
              {path.filter((l) => marks[i].split(",").includes(l.id)).length} of{" "}
              {path.length} practiced
            </small>
            <h2>{i ? "Deep Learning" : "Machine Learning"} ↗</h2>
            <p>
              {i
                ? "Trace signals from tensors through neural networks to attention."
                : "Fit a line, draw a decision boundary and combine models."}
            </p>
          </div>
          <Diagram network={!!i} />
        </Link>
      ))}
    </section>
  );
}
