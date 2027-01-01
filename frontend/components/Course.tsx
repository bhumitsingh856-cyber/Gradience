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
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FlaskConical,
  HelpCircle,
  Link2,
  Sigma,
  Sparkles,
  Wrench,
} from "lucide-react";
import { course, tracks } from "@/content/fundamentals/course";
import { Demo } from "./Demo";
import { Resources } from "./Resources";
import { download, mark, list, useLocal } from "@/lib/local";
import { deep, groups as deepTracks } from "@/content/deep/path";
import { ArchDiagram } from "./diagrams/ArchDiagram";
import { CnnPlayground } from "./CnnPlayground";
export { Curriculum } from "./Curriculum";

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

const diagramLessons = new Set([
  "lenet",
  "cnn",
  "conv",
  "pool",
  "alex",
  "vgg",
  "inception",
  "resnet",
  "skip",
  "densenet",
  "mobile",
  "efficientnet",
  "grouped",
  "transposed",
  "dimensions",
  "neuron",
  "dense",
  "mlp",
  "forward",
  "backprop",
  "rnn",
  "bptt",
  "stacked",
  "lstm",
  "gru",
  "bidirectional",
  "seq2seq",
  "embedding",
  "qkv",
  "attention",
  "heads",
  "mask",
  "crossattention",
  "transformer",
  "bert",
  "gpt",
  "vit",
  "transfer",
  "ae",
  "denoise",
  "vae",
  "gan",
  "diffusion",
]);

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
  const lessonNum = group.lessons.findIndex((a) => a.id === l.id) + 1;

  const [ask, show] = useState(l.id === "lenet"),
    [edited, edit] = useState<string | null>(null),
    [copiedLink, setCopiedLink] = useState(false);
  const sim = dl ? deep[i].sim : "";
  const [source, setSource] = useState("");
  const [program, open] = useState("");

  const starred = list(useLocal("stars")).includes(l.id as Id);
  const readKey = base + l.id;
  const hasRead = useLocal("readLessons").split(",").includes(readKey);
  const practiced = useLocal(dl ? "deep" : "course")
    .split(",")
    .filter(Boolean)
    .includes(l.id);

  const components = useMemo(() => {
    const ready = (node: HTMLPreElement | null) => {
      if (node) setSource(node.textContent || "");
    };
    return {
      ConceptCheck,
      GateLab,
      TranslationLab,
      ArchDiagram,
      CnnPlayground,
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

  const showAutoDiagram = dl && diagramLessons.has(l.id) && l.id !== "lenet";
  const showCnnExplorer = dl && (l.id === "conv" || l.id === "cnn");

  return (
    <main className="wrap page reader" data-lesson={l.id}>
      <Index dl={dl} id={l.id} />

      <Outline
        next={next?.title}
        href={next && base + next.id}
        topics={dl ? deep[i].refs : undefined}
      >
        <div id="mentor" className="railCard stack" style={{ gap: "10px" }}>
          {!ask ? (
            <>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div className="row" style={{ gap: "7px" }}>
                  <Sparkles size={16} style={{ color: "var(--accent)" }} />
                  <strong style={{ fontSize: "14px" }}>AI Tutor</strong>
                </div>
                <span className="metaPill" style={{ fontSize: "10.5px" }}>
                  Lesson context
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "12.5px" }}>
                Ask about {l.title} or walk through the calculation
                step-by-step.
              </p>
              <button
                className="btn outlineBtn"
                aria-expanded={ask}
                onClick={() => show(true)}
              >
                Ask about this lesson
              </button>
            </>
          ) : (
            <>
              <button
                className="btn outlineBtn"
                aria-expanded={ask}
                onClick={() => show(false)}
              >
                Close tutor
              </button>
              <Suspense fallback={<p>Opening tutor…</p>}>
                <Tutor
                  lesson={l.title}
                  chapter={l.id}
                  track={dl ? "deep" : "fundamentals"}
                />
              </Suspense>
            </>
          )}
        </div>
      </Outline>

      <article className="prose">
        <div className="lessonHeader">
          <div className="lessonBreadcrumb">
            <Link href={home}>{dl ? "Deep Learning" : "Machine Learning"}</Link>
            <span>›</span>
            <span>{group.title}</span>
            <span>›</span>
            <span>{l.id === "lenet" ? "LeNet-5" : l.chapter}</span>
          </div>

          <div className="lessonTitleRow">
            <h1>{l.id === "lenet" ? "LeNet-5: The Pioneer CNN" : l.title}</h1>
            <div className="row flex-wrap" style={{ gap: "6px" }}>
              <button
                type="button"
                className="icon"
                aria-label="Bookmark lesson"
                aria-pressed={starred}
                title="Bookmark lesson"
                onClick={() => mark("stars", l.id, true)}
              >
                <Bookmark
                  size={16}
                  fill={starred ? "currentColor" : "none"}
                  style={{ color: starred ? "var(--amber)" : undefined }}
                />
              </button>
              <button
                type="button"
                className="icon"
                aria-label="Copy lesson link"
                title={copiedLink ? "Link copied" : "Copy lesson link"}
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1800);
                }}
              >
                {copiedLink ? (
                  <Check size={16} style={{ color: "var(--green)" }} />
                ) : (
                  <Link2 size={16} />
                )}
              </button>
              {prev && (
                <Link className="btn outlineBtn" href={base + prev.id}>
                  <ChevronLeft size={15} /> Prev
                </Link>
              )}
              {next && (
                <Link className="btn primary" href={base + next.id}>
                  Next <ChevronRight size={15} />
                </Link>
              )}
            </div>
          </div>

          <p style={{ margin: "10px 0 0", fontSize: "15.5px" }}>
            {l.goal}{" "}
            {!prev && dl ? (
              <span>Prerequisites: basic arithmetic and Python lists.</span>
            ) : (
              prev && (
                <span>
                  Builds on <Link href={base + prev.id}>{prev.title}</Link>.
                </span>
              )
            )}
          </p>

          <div className="lessonMetaRow">
            <span className="metaPill violet">{group.title}</span>
            <span className="metaPill cyan">
              {dl
                ? diagramLessons.has(l.id)
                  ? "Architecture"
                  : "Deep Learning"
                : "ML Concept"}
            </span>
            <span
              className={`metaPill ${
                group.level === "Beginner"
                  ? "green"
                  : group.level === "Intermediate"
                    ? "cyan"
                    : "amber"
              }`}
            >
              {group.level}
            </span>
            {practiced && (
              <span className="metaPill green">
                <Check size={12} /> Practiced
              </span>
            )}
            <span
              className="row"
              style={{
                marginLeft: "auto",
                fontSize: "12.5px",
                color: "var(--muted)",
                gap: "12px",
              }}
            >
              <span className="row" style={{ gap: "5px" }}>
                <Clock size={13} /> ~{dl ? 20 : 15} min
              </span>
              <span>
                Lesson {lessonNum} of {group.lessons.length}
              </span>
            </span>
          </div>

          <div className="sectionJumps" id="intuition">
            <a href="#intuition">
              <BookOpen size={14} /> Learn
            </a>
            <a href="#simulation">
              <FlaskConical size={14} /> Visual Walkthrough
            </a>
            <a href="#calculation">
              <Sigma size={14} /> Mathematics
            </a>
            <a href="#implementation">
              <Code2 size={14} /> Implementation
            </a>
            <a href={dl ? "#reasoning" : "#assessment"}>
              <HelpCircle size={14} /> Practice
            </a>
            <a href="#references">
              <Wrench size={14} /> Resources
            </a>
          </div>
        </div>

        {showAutoDiagram && <ArchDiagram name={l.id} />}
        {showCnnExplorer && <CnnPlayground />}

        <Suspense fallback={<p role="status">Opening lesson…</p>}>
          <Article components={components} />
        </Suspense>

        {dl && (
          <div className="stack" style={{ marginTop: "18px", gap: "12px" }}>
            <div className="row flex-wrap">
              <button
                className="btn primary"
                disabled={!source}
                onClick={() =>
                  open(
                    program ? "" : source.split("# PyTorch example")[0].trim(),
                  )
                }
              >
                {program
                  ? "Close Python lab"
                  : "Try the manual calculation in Python"}
              </button>
              <button
                type="button"
                className="btn outlineBtn"
                disabled={!source}
                onClick={() => download(l.id + "_lesson.py", edited ?? source)}
              >
                Download PyTorch script
              </button>
            </div>
            {program && (
              <Suspense fallback={<p>Preparing Python…</p>}>
                <Code snippet={program} lesson={"deep-" + l.id} />
              </Suspense>
            )}
            <details className="box" style={{ padding: "14px 18px" }}>
              <summary>Edit the PyTorch script (local execution)</summary>
              <p style={{ fontSize: "13.5px" }}>
                Browser Python executes NumPy &amp; arithmetic. For full PyTorch
                models, edit below, download, and run locally with{" "}
                <code>
                  uv run --with torch{" "}
                  {l.id === "lenet" ? "--with torchvision " : ""}python {l.id}
                  _lesson.py
                </code>
                .
              </p>
              <textarea
                aria-label="PyTorch script"
                rows={12}
                value={edited ?? source}
                onChange={(e) => edit(e.target.value)}
                className="w-full font-mono"
              />
            </details>
          </div>
        )}

        {!dl &&
          (l.native ? (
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
          ))}

        <button
          type="button"
          className="btn outlineBtn"
          aria-pressed={hasRead}
          onClick={() => mark("readLessons", readKey, true)}
        >
          {hasRead ? "✓ Read · Undo" : "Mark as read"}
        </button>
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
          <label className="stack" style={{ gap: "8px" }}>
            <strong style={{ fontSize: "15.5px" }}>{l.question}</strong>
            <input
              required
              type="number"
              step="any"
              placeholder="Enter numeric answer…"
              value={answer}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button className="btn primary">Check answer</button>
          {feedback && (
            <span
              role="status"
              style={{
                fontSize: "14px",
                color: feedback.startsWith("Correct.")
                  ? "var(--green)"
                  : "var(--amber)",
                fontWeight: 600,
              }}
            >
              {feedback}
            </span>
          )}
        </form>

        {!dl && (
          <div
            className="row flex-wrap"
            style={{ gap: "16px", marginTop: "14px" }}
          >
            <Link
              className="link"
              href={
                (course.some((v) => v.id === l.algorithm)
                  ? "/course/"
                  : "/learn/") + l.algorithm
              }
            >
              Explore the related lesson (
              {registry[l.algorithm as Id]?.[0] || l.algorithm}) →
            </Link>
            {["forest-lab", "gradient-boost", "kernel"].includes(l.id) && (
              <Link className="link" href="/advanced">
                Open advanced labs →
              </Link>
            )}
          </div>
        )}

        <Resources id={l.id} topics={dl ? deep[i].refs : undefined} />

        <div className="chapterEnd sectionhead">
          {prev ? (
            <Link href={base + prev.id} className="btn outlineBtn">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {group.title === "Ensemble learning" ? (
            <Link href="/ensembles" className="link">
              Ensemble path
            </Link>
          ) : (
            <Link href={home} className="link">
              Curriculum
            </Link>
          )}
          {next && (
            <Link href={base + next.id} className="btn primary">
              {next.title} →
            </Link>
          )}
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
                  ? "var(--amber-text)"
                  : "var(--cyan-text)",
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
