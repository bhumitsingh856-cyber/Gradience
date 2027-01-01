"use client";
import "katex/dist/katex.min.css";
import { Index, Outline } from "./Reading";
import { registry, type Id } from "@/algorithms";
import { ConceptCheck } from "./ConceptCheck";
import Link from "next/link";
import {
  isValidElement,
  lazy,
  Suspense,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { course, tracks } from "@/content/fundamentals/course";
import { Demo } from "./Demo";
import { Resources } from "./Resources";
import { download, mark, useLocal } from "@/lib/local";
import { deep, groups as deepTracks } from "@/content/deep/path";
const Tutor = lazy(() => import("./playground/Tutor"));
const TranslationLab = lazy(() =>
  import("./GateLab").then((m) => ({ default: m.TranslationLab })),
);
const GateLab = lazy(() => import("./GateLab"));
const DeepLab = lazy(() => import("./DeepLab"));
const deepChapters = Object.fromEntries(
  deep.map((l) => [l.id, lazy(() => import(`../content/deep/${l.id}.mdx`))]),
);
const Code = lazy(() => import("./playground/Code"));
const chapters = Object.fromEntries(
  course.map((l) => [
    l.id,
    lazy(() => import(`../content/fundamentals/${l.id}.mdx`)),
  ]),
);
const labs: Record<string, string[]> = {
  "Supervised learning": [
    "linear",
    "polynomial",
    "ridge",
    "lasso",
    "logistic",
    "knn",
    "tree",
    "bayes",
  ],
  "Unsupervised learning": ["kmeans", "dbscan", "pca"],
  "Model evaluation and optimization": ["descent"],
};
export function Curriculum({
  only,
  dl = false,
}: {
  only?: string;
  dl?: boolean;
}) {
  const base = dl ? "/deep/" : "/course/";
  const paths = dl ? deepTracks : tracks;
  const done = useLocal(dl ? "deep" : "course").split(",");
  const anchors = dl
    ? [0, 1, 9, 2, 3, 10, 4, 5, 6, 11, 7, 8]
    : [0, 1, 2, 4, 5, 3, 6];
  const groups = paths.filter((g) => !only || g.title === only);
  const path = groups.flatMap((g) => g.lessons.map((l) => l.id));
  const count = path.filter((id) => done.includes(id)).length;
  return (
    <section className="courseList journey">
      <div className="sectionhead">
        <h2>
          {only
            ? "Path progress"
            : dl
              ? "Deep learning roadmap"
              : "Machine learning roadmap"}
        </h2>
        <code>
          {count} of {path.length} practiced
        </code>
      </div>
      <progress max={path.length} value={count} aria-label="Concept progress" />
      {!only && (
        <div className="row flex-wrap">
          {groups.map((g, j) => (
            <Link key={g.title} className="chip" href={"#track-" + anchors[j]}>
              {g.title}
            </Link>
          ))}
        </div>
      )}
      {groups.map((g, j) => (
        <section
          key={g.title}
          className="courseList"
          id={"track-" + anchors[j]}
        >
          <div className="sectionhead mt-8">
            <h3>
              <code>{String(j + 1).padStart(2, "0")}　</code>
              {g.title}
            </h3>
            <small>
              {g.level} · {g.lessons.filter((l) => done.includes(l.id)).length}/
              {g.lessons.length}
            </small>
          </div>
          {j > 0 && (
            <p className="muted">
              Builds on{" "}
              <a href={"#track-" + anchors[j - 1]}>{groups[j - 1].title}</a>
            </p>
          )}
          {g.title === "Ensemble learning" && !only && (
            <Link href="/ensembles">
              <span>↗</span>
              <strong>Open the ensemble path</strong>
            </Link>
          )}
          {!dl && labs[g.title] && (
            <div className="row flex-wrap mt-4">
              <small>Algorithm workspaces</small>
              {labs[g.title].map((id) => (
                <Link key={id} prefetch={false} href={"/learn/" + id}>
                  {registry[id as Id][0]}
                </Link>
              ))}
            </div>
          )}
          {g.lessons.map((l, i) => (
            <div key={l.id} className="courseList">
              {l.chapter !== g.lessons[i - 1]?.chapter && (
                <h4 className="mt-6 mb-2">{l.chapter}</h4>
              )}
              <Link prefetch={false} href={base + l.id} key={l.id}>
                <code>
                  {done.includes(l.id) ? "✓" : String(i + 1).padStart(2, "0")}
                </code>
                <div>
                  <strong>{l.title}</strong>
                  <p>{l.goal}</p>
                </div>
                <small>
                  {dl ? "PyTorch" : l.native ? "Local Python" : "Interactive"} →
                </small>
              </Link>
            </div>
          ))}
        </section>
      ))}
    </section>
  );
}
export default function Lesson({ i, dl = false }: { i: number; dl?: boolean }) {
  const path = dl ? deep : course,
    base = dl ? "/deep/" : "/course/",
    home = dl ? "/deep" : "/roadmap";
  const l = path[i],
    Article = (dl ? deepChapters : chapters)[l.id],
    prev = path[i - 1],
    next = path[i + 1];
  const group = (dl ? deepTracks : tracks).find((g) =>
    g.lessons.some((a) => a.id === l.id),
  )!;
  const [ask, show] = useState(false),
    [edited, edit] = useState<string | null>(null);
  const sim = dl ? deep[i].sim : "";
  const [source, setSource] = useState("");
  const [program, open] = useState("");
  const components = useMemo(() => {
    const ready = (node: HTMLPreElement | null) => {
      if (node) setSource(node.textContent || "");
    };
    return {
      ConceptCheck,
      GateLab,
      TranslationLab,
      Demo: () => (
        <div id="simulation">
          {sim ? <DeepLab id={l.id} sim={sim} /> : <Demo id={l.id} />}
        </div>
      ),
      pre: ({ children }: { children?: ReactNode }) => (
        <pre ref={ready}>
          {isValidElement<{ children?: string }>(children) &&
          typeof children.props.children === "string" ? (
            <PythonText source={children.props.children} />
          ) : (
            children
          )}
        </pre>
      ),
    };
  }, [l.id, sim]);
  const [answer, set] = useState(""),
    [feedback, say] = useState("");
  return (
    <main className="wrap page reader">
      <Index dl={dl} id={l.id} />
      <Outline next={next?.title} href={next && base + next.id}>
        <div id="mentor" className="stack">
          <button
            className="btn outlineBtn"
            aria-expanded={ask}
            onClick={() => show(!ask)}
          >
            {ask ? "Close tutor" : "Ask about this lesson"}
          </button>
          {ask && (
            <Suspense fallback={<p>Opening tutor…</p>}>
              <Tutor
                lesson={l.title}
                chapter={l.id}
                track={dl ? "deep" : "fundamentals"}
              />
            </Suspense>
          )}
        </div>
      </Outline>
      <article className="prose">
        <small>
          <Link href={home}>{dl ? "Deep Learning" : "Machine Learning"}</Link>
          　/　{group.title}　/　{l.chapter}　/　{group.level}　·　
          {group.lessons.findIndex((a) => a.id === l.id) + 1} of{" "}
          {group.lessons.length}
        </small>
        <h1>{l.title}</h1>
        <blockquote id="intuition">
          {l.goal}{" "}
          {!prev && dl
            ? "Prerequisites · Basic arithmetic and Python lists"
            : prev && (
                <>
                  Builds on <Link href={base + prev.id}>{prev.title}</Link>.
                </>
              )}
        </blockquote>
        <div className="sectionJumps">
          <a href="#intuition">Learn</a>
          <a href="#simulation">Playground</a>
          <a href="#calculation">Mathematics</a>
          <a href="#implementation">Implementation</a>
          <a href={dl ? "#reasoning" : "#assessment"}>Practice</a>
          <a href="#references">Resources</a>
        </div>
        <Suspense fallback={<p role="status">Opening lesson…</p>}>
          <Article components={components} />
        </Suspense>
        {dl && (
          <>
            <button
              className="btn primary"
              disabled={!source}
              onClick={() =>
                open(program ? "" : source.split("# PyTorch example")[0].trim())
              }
            >
              {program
                ? "Close Python lab"
                : "Try the manual calculation in Python"}
            </button>
            {program && (
              <Suspense fallback={<p>Preparing Python…</p>}>
                <Code snippet={program} lesson={"deep-" + l.id} />
              </Suspense>
            )}
            <details className="box">
              <summary>Edit the PyTorch script</summary>
              <p>
                Install torch in a local Python environment. Edit here, download
                and run with Python. The browser simulation uses a separate
                teaching model.
              </p>
              <textarea
                aria-label="PyTorch script"
                rows={12}
                value={edited ?? source}
                onChange={(e) => edit(e.target.value)}
                className="w-full font-mono"
              />
            </details>
          </>
        )}
        {l.native ? (
          <button
            className="btn outlineBtn"
            disabled={!source}
            onClick={() => download(l.id + "_lesson.py", edited ?? source)}
          >
            Download Python script
          </button>
        ) : program ? (
          <Suspense fallback={<p>Preparing Python…</p>}>
            <Code snippet={program} lesson={l.id} />
          </Suspense>
        ) : (
          <button
            className="btn outlineBtn"
            disabled={!source}
            onClick={() => open(source)}
          >
            Edit and run this example
          </button>
        )}
        <h2 id="knowledge-check">Check your understanding</h2>
        <form
          id="assessment"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const ok =
              answer !== "" && Math.abs(+answer - Number(l.answer)) < 0.0001;
            if (ok) mark(dl ? "deep" : "course", l.id);
            say((ok ? "Correct. " : "Try again. ") + l.hint);
          }}
        >
          <label className="stack">
            {l.question}
            <input
              required
              type="number"
              step="any"
              value={answer}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button className="btn primary">Check answer</button>
          <span role="status">{feedback}</span>
        </form>
        {!dl && (
          <Link
            className="link"
            href={
              (course.some((v) => v.id === l.algorithm)
                ? "/course/"
                : "/learn/") + l.algorithm
            }
          >
            Explore the related lesson →
          </Link>
        )}
        {["forest-lab", "gradient-boost", "kernel"].includes(l.id) && (
          <Link className="link" href="/advanced">
            Open advanced labs →
          </Link>
        )}
        <Resources id={l.id} topics={dl ? deep[i].refs : undefined} />
        <div className="chapterEnd sectionhead">
          {prev && <Link href={base + prev.id}>← {prev.title}</Link>}
          {group.title === "Ensemble learning" ? (
            <Link href="/ensembles">Ensemble path</Link>
          ) : (
            <Link href={home}>Curriculum</Link>
          )}
          {next && <Link href={base + next.id}>{next.title} →</Link>}
        </div>
      </article>
    </main>
  );
}

function PythonText({ source }: { source: string }) {
  const tokens = source.split(
    /(#[^\n]*|"(?:\\.|[^"\n])*"|'(?:\\.|[^'\n])*'|\b(?:import|from|def|as|if|else|return|class|for|in|with|print|True|False|None|while|and|or|not|lambda)\b|\b\d+(?:\.\d+)?\b)/g,
  );
  return (
    <code>
      {tokens.map((t, i) =>
        i % 2 ? (
          <span
            key={i}
            style={{
              color: t.startsWith("#")
                ? "var(--muted)"
                : /^[a-z]/i.test(t)
                  ? "var(--copper)"
                  : "var(--green)",
            }}
          >
            {t}
          </span>
        ) : (
          t
        ),
      )}
    </code>
  );
}
