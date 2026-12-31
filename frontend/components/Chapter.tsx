"use client";
import { useRails } from "./Reading";
import Link from "next/link";
import {
  useEffect,
  useState,
  useRef,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, FlaskConical } from "lucide-react";
import { type Lab } from "@/store";
import {
  registry,
  ids,
  type Id,
  preset,
  next,
  init,
  linearStats,
} from "@/algorithms";
import { Hill } from "./Demo";
import { Resources } from "./Resources";
import { Scatter } from "./visualization/Scatter";
import { Inspector } from "./playground/Inspector";
import { Range } from "./ui/Range";
import { Button } from "./ui";
import { num } from "@/lib/local";
import { motion } from "motion/react";
import "katex/dist/katex.min.css";

const chapters = Object.fromEntries(
  ids.map((id) => [id, lazy(() => import(`../content/algorithms/${id}.mdx`))]),
);
const worked = {
  ...preset("linear"),
  data: [
    { x: 1, y: 2, c: 0 },
    { x: 2, y: 3, c: 0 },
    { x: 3, y: 5, c: 0 },
  ],
  params: { ...preset("linear").params, rate: 0.05 },
};
function FitExample() {
  const [w, weight] = useState(1),
    [b, bias] = useState(1);
  const f = {
    ...init(worked),
    weights: [w],
    b,
    ...linearStats(worked.data, w, b),
  };
  return (
    <figure className="experiment">
      <figcaption>Fig. 1　A line through three observations</figcaption>
      <div className="exampleGrid">
        <Scatter run={{ config: worked, cursor: 0, history: [f] }} />
        <div className="stack">
          <Range label="Slope" value={w} min={-1} max={3} onChange={weight} />
          <Range label="Intercept" value={b} min={-2} max={3} onChange={bias} />
          <code>
            ŷ(2) = {num(2 * w + b)}
            <br />
            MSE = {num(f.loss)}
          </code>
        </div>
      </div>
    </figure>
  );
}
function Iterations() {
  const [i, set] = useState(1);
  const frames = [init(worked)];
  while (frames.length <= 5) frames.push(next(worked, frames.at(-1)!));
  const f = frames[i],
    stats = linearStats(worked.data, f.weights[0], f.b);
  return (
    <figure className="experiment">
      <figcaption>Fig. 2　A batch update at α = 0.05</figcaption>
      <div className="row flex-wrap">
        {frames.map((_, j) => (
          <button
            key={j}
            className="chip"
            aria-pressed={i === j}
            onClick={() => set(j)}
          >
            Step {j}
          </button>
        ))}
      </div>
      <div className="tableScroll">
        <table>
          <thead>
            <tr>
              {["x", "y", "ŷ", "e = ŷ − y", "e²", "ex"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {worked.data.map(({ x, y }) => {
              const a = f.weights[0] * x + f.b,
                e = a - y;
              return (
                <tr key={x}>
                  {[x, y, a, e, e * e, e * x].map((v, k) => (
                    <td key={k}>{k < 2 ? v : num(v, 5)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <code>
        MSE = {num(3 * f.loss, 5)} / 3 ≈ {num(f.loss, 5)}
        <br />
        w′ ≈ {num(f.weights[0], 5)} − 0.05 × ({num(stats.dw, 5)}) ≈{" "}
        {num(f.weights[0] - 0.05 * stats.dw, 5)}
        <br />
        b′ ≈ {num(f.b, 5)} − 0.05 × ({num(stats.db, 5)}) ≈{" "}
        {num(f.b - 0.05 * stats.db, 5)}
      </code>
    </figure>
  );
}
function Show({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
function Hide() {
  return null;
}
function heading({ children }: { children?: ReactNode }) {
  return (
    <h2
      id={
        "part-" +
        String(children)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
      }
    >
      {children}
    </h2>
  );
}
function Text({
  id,
  math,
  lab,
  go,
}: {
  id: Id;
  math: boolean;
  lab: Lab;
  go: (t: string) => void;
}) {
  useRails();
  const Article = chapters[id],
    ref = useRef<HTMLElement>(null),
    [toc, index] = useState<string[][]>([]);
  const position = ids.indexOf(id);
  useEffect(() => {
    index(
      [...ref.current!.querySelectorAll("h2[id]")].map((el) => [
        el.id,
        el.textContent || "",
      ]),
    );
  }, [id, math]);
  const components = {
    Learn: math ? Hide : Show,
    Maths: math ? Show : Hide,
    h2: heading,
    Hill,
    FitExample,
    Iterations,
    Experiment: ({
      example,
      children,
    }: {
      example?: boolean;
      children?: ReactNode;
    }) => (
      <div className="experiment">
        <div>{children}</div>
        <Button
          onClick={() => {
            if (example) {
              if (
                !confirm(
                  "Load the three worked observations and start at zero? You can undo this change.",
                )
              )
                return;
              lab.getState().load({ ...worked, id });
            }
            go("Playground");
          }}
        >
          <FlaskConical />
          {example ? "Load worked example" : "Try in playground"}
        </Button>
      </div>
    ),
  };
  return (
    <div className="reader folio">
      <details open className="indexRail">
        <summary>Algorithms</summary>
        <div className="switchTrack">
          <Link href="/roadmap">ML</Link>
          <Link href="/deep">DL</Link>
        </div>
        {ids.map((a, j) => (
          <Link
            key={a}
            prefetch={false}
            href={"/learn/" + a}
            aria-current={id === a ? "page" : undefined}
          >
            <span>{j + 1}</span>
            {registry[a][0]}
          </Link>
        ))}
      </details>
      <div className="contents">
        <small>On this page</small>
        {toc.map(([key, title]) => (
          <a
            key={key}
            href={"#" + key}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(key)?.scrollIntoView();
            }}
          >
            {title}
          </a>
        ))}
        <a href="#references">Resources</a>
        <hr />
        <button onClick={() => go("Playground")}>
          <FlaskConical size={15} />
          Open playground
        </button>
      </div>
      <motion.article
        key={id + String(math)}
        className="prose"
        ref={ref}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Article components={components} />
        <Resources id={id} />
        {math && (
          <>
            <h2 id="live-inspector">Your experiment</h2>
            <Inspector lab={lab} />
          </>
        )}
        <div className="sectionhead chapterEnd">
          <Button onClick={() => go(math ? "Learn" : "Mathematics")}>
            {math ? "Read chapter" : "Explore the mathematics"}
            <ArrowRight />
          </Button>
          <Button variant="primary" onClick={() => go("Playground")}>
            Open playground
          </Button>
        </div>
        <div className="sectionhead chapterEnd">
          {position > 0 && (
            <Link href={"/learn/" + ids[position - 1]} className="link">
              <ArrowLeft />
              {registry[ids[position - 1]][0]}
            </Link>
          )}
          {position < ids.length - 1 ? (
            <Link className="link" href={"/learn/" + ids[position + 1]}>
              {registry[ids[position + 1]][0]}
              <ArrowRight />
            </Link>
          ) : (
            <Link href="/roadmap" className="link">
              Learning path
            </Link>
          )}
        </div>
      </motion.article>
    </div>
  );
}
export function Chapter(props: Parameters<typeof Text>[0]) {
  return (
    <Suspense fallback={<p role="status">Opening chapter…</p>}>
      <Text key={String(props.math)} {...props} />
    </Suspense>
  );
}
