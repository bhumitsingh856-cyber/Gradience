"use client";
import Link from "next/link";
import { lazy, Suspense, useState, useMemo, type ReactNode } from "react";
import { course } from "@/content/fundamentals/course";
import { Demo } from "./Demo";
import { Resources } from "./Resources";
import { mark, useLocal } from "@/lib/local";
const Code = lazy(() => import("./playground/Code"));
const chapters = Object.fromEntries(
  course.map((l) => [
    l.id,
    lazy(() => import(`../content/fundamentals/${l.id}.mdx`)),
  ]),
);
export function Curriculum() {
  const done = useLocal("course").split(",");
  const count = course.filter((l) => done.includes(l.id)).length;
  return (
    <section className="courseList">
      <div className="sectionhead">
        <h2>Core concepts</h2>
        <code>
          {count} of {course.length} practiced
        </code>
      </div>
      <progress
        max={course.length}
        value={count}
        aria-label="Concept progress"
      />
      {course.map((l, i) => (
        <Link href={"/course/" + l.id} key={l.id}>
          <code>
            {done.includes(l.id) ? "✓" : String(i + 1).padStart(2, "0")}
          </code>
          <div>
            <strong>{l.title}</strong>
            <p>{l.goal}</p>
          </div>
          <small>
            {i < 6 ? "Beginner" : i < 13 ? "Intermediate" : "Advanced"} →
          </small>
        </Link>
      ))}
    </section>
  );
}
export default function Lesson({ i }: { i: number }) {
  const l = course[i],
    Article = chapters[l.id],
    prev = course[i - 1],
    next = course[i + 1];
  const [source, setSource] = useState("");
  const [program, open] = useState("");
  const components = useMemo(() => {
    const ready = (node: HTMLPreElement | null) => {
      if (node) setSource(node.textContent || "");
    };
    return {
      Demo: () => <Demo id={l.id} />,
      pre: ({ children }: { children?: ReactNode }) => (
        <pre ref={ready}>{children}</pre>
      ),
    };
  }, [l.id]);
  const [answer, set] = useState(""),
    [feedback, say] = useState("");
  const done = useLocal("course").split(",");
  return (
    <main className="wrap page reader">
      <aside className="contents">
        <Link href="/roadmap">← All lessons</Link>
        {course.map((v, j) => (
          <Link
            key={v.id}
            aria-current={j === i ? "page" : undefined}
            href={"/course/" + v.id}
          >
            {done.includes(v.id) ? "✓" : j + 1}　{v.title}
          </Link>
        ))}
      </aside>
      <article className="prose">
        <small>
          Core concepts　/　{i + 1} of {course.length}
        </small>
        <h1>{l.title}</h1>
        <blockquote>
          {l.goal}{" "}
          {prev && (
            <>
              Builds on <Link href={"/course/" + prev.id}>{prev.title}</Link>.
            </>
          )}
        </blockquote>
        <Suspense fallback={<p role="status">Opening lesson…</p>}>
          <Article components={components} />
        </Suspense>
        {program ? (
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
        <h2>Check your understanding</h2>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const ok =
              answer !== "" && Math.abs(+answer - Number(l.answer)) < 0.0001;
            if (ok) mark("course", l.id);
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
        <Link className="link" href={"/learn/" + l.algorithm}>
          Explore the related algorithm →
        </Link>
        <Resources id={l.id} />
        <div className="chapterEnd sectionhead">
          <Link href="/roadmap">Curriculum</Link>
          {next && <Link href={"/course/" + next.id}>{next.title} →</Link>}
        </div>
      </article>
    </main>
  );
}
