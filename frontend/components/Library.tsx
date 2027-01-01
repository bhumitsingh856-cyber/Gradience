"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ids,
  isReg,
  isClass,
  simple,
  iterative,
  registry,
  type Id,
  linearStats,
  generate,
} from "@/algorithms";
import { parseRun } from "@/store";
import {
  useLocal,
  list,
  mark,
  download,
  all,
  remove,
  rename,
  save,
  restore,
  type Saved,
  num,
} from "@/lib/local";
import Vectors from "@/content/mathematics/vectors.mdx";
import Validation from "@/content/fundamentals/general.mdx";
import "katex/dist/katex.min.css";
import { course, tracks } from "@/content/fundamentals/course";
import { deep, groups as deepGroups } from "@/content/deep/path";
import { Curriculum } from "./Curriculum";
import { units } from "@/content/fundamentals/path";
import { Cards } from "@/components/Cards";
import { Button, ProgressRing } from "@/components/ui";
import { Range } from "@/components/ui/Range";
import { Appearance } from "@/components/layout/Shell";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";

export function Explorer() {
  const [q, set] = useState(""),
    [filters, update] = useState<Record<string, string>>({});
  const facets: Record<string, (id: Id) => string> = {
    Category: (id) => registry[id][1],
    Level: (id) => registry[id][4],
    Learning: (id) =>
      isClass(id) || isReg(id) ? "Supervised" : "Unsupervised",
    Family: (id) =>
      ["ridge", "lasso", "linear", "logistic", "descent"].includes(id)
        ? "Linear models"
        : ["knn", "dbscan", "kmeans"].includes(id)
          ? "Distance-based"
          : registry[id][0],
    Prerequisite: (id) =>
      id === "pca"
        ? "Linear algebra"
        : id === "kmeans" || id === "knn" || id === "dbscan"
          ? "Distance"
          : iterative(id)
            ? "Derivatives"
            : "Probability",
    Visualization: (id) =>
      simple(id)
        ? "Loss surface"
        : isClass(id)
          ? "Decision boundary"
          : isReg(id)
            ? "Regression curve"
            : id === "pca"
              ? "Projection"
              : "Clusters",
  };
  const items = ids.filter(
    (id) =>
      registry[id].join(" ").toLowerCase().includes(q.toLowerCase()) &&
      Object.keys(facets).every(
        (k) => !filters[k] || facets[k](id) === filters[k],
      ),
  );
  return (
    <>
      <Link className="link" href="/advanced">
        Advanced labs · Multiple regression, 3D PCA, hierarchical clustering,
        SVM and ensembles →
      </Link>
      <input
        aria-label="Search algorithms"
        placeholder="Search algorithms or concepts…"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <div className="row flex-wrap">
        {Object.entries(facets).map(([key, get]) => (
          <select
            key={key}
            aria-label={key}
            value={filters[key] || ""}
            onChange={(e) => update({ ...filters, [key]: e.target.value })}
          >
            <option value="">{key}</option>
            {Array.from(new Set(ids.map(get))).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        ))}
        <Button
          onClick={() => {
            set("");
            update({});
          }}
        >
          Clear
        </Button>
      </div>
      {items.length ? (
        <Cards items={items} />
      ) : (
        <p>No algorithms match these filters.</p>
      )}
    </>
  );
}

export function Roadmap() {
  const done = list(useLocal("modules")) as string[],
    [answers, set] = useState<Record<number, number>>({});
  return (
    <>
      <Curriculum />
      <h2 style={{ marginTop: "24px" }}>Module reviews and algorithm labs</h2>
      {units.map(([name, topic, body, items, q, choices, correct], i) => (
        <details
          className="box"
          style={{ padding: "18px 20px" }}
          key={name}
          open={i === 0}
        >
          <summary>
            {String(i + 1).padStart(2, "0")}　{name}{" "}
            {done.includes("m" + i) ? "✓" : ""}
          </summary>
          <div className="stack mt-5">
            <small className="eyebrow">
              {i ? "Builds on " + units[i - 1][0] : "Start here"}
            </small>
            <h3>{topic}</h3>
            <p>{body}</p>
            {i === 8 && (
              <article className="prose">
                <Validation />
              </article>
            )}
            {i === 0 && (
              <Link className="link" href="/math">
                Work through vectors and matrices →
              </Link>
            )}
            {[5, 7, 9].includes(i) && (
              <Link className="link" href="/advanced">
                Try the advanced labs →
              </Link>
            )}
            <div className="row flex-wrap">
              {items.map((a) => (
                <Link key={a} className="btn outlineBtn" href={"/learn/" + a}>
                  {registry[a][0]}
                </Link>
              ))}
              {i === 2 && (
                <Link href="/datasets" className="link">
                  Dataset studio
                </Link>
              )}
            </div>
            <strong>{q}</strong>
            <div className="row flex-wrap">
              {choices.map((v, j) => (
                <button
                  className="chip"
                  aria-pressed={answers[i] === j}
                  key={v}
                  onClick={() => {
                    set({ ...answers, [i]: j });
                    if (j === correct) mark("modules", "m" + i);
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
            {i in answers && (
              <p>
                {answers[i] === correct
                  ? "Correct. " +
                    (i < 9
                      ? "Next up · " + units[i + 1][0]
                      : "You reached the end of this path.")
                  : "Review the explanation and try again."}
              </p>
            )}
          </div>
        </details>
      ))}
    </>
  );
}

export function SavedList({ short = false }: { short?: boolean }) {
  const [items, set] = useState<Saved[]>([]),
    [error, say] = useState("");
  function refresh() {
    all()
      .then(set)
      .catch(() => say("IndexedDB is unavailable. Check browser permissions."));
  }
  useEffect(refresh, []);
  async function attempt(fn: () => Promise<unknown>) {
    try {
      await fn();
      refresh();
      say("");
    } catch {
      say(
        "Could not read or write this experiment. Check the file and storage quota.",
      );
    }
  }
  return (
    <div className="stack">
      {!short && (
        <label className="stack box" style={{ padding: "16px" }}>
          <strong>Import experiment JSON</strong>
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file)
                void attempt(async () => {
                  if (file.size > 2000000) throw Error();
                  await save(
                    parseRun(JSON.parse(await file.text())),
                    file.name.slice(0, 80),
                  );
                });
            }}
          />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      {!items.length && (
        <p>
          No saved experiments yet. Use Save in a workspace to keep the dataset,
          settings and training history here.
        </p>
      )}
      {items.slice(0, short ? 3 : undefined).map((item) => {
        const { key, name, revisions } = item,
          r = revisions.at(-1)!;
        return (
          <div className="box stack" style={{ padding: "18px" }} key={key}>
            <div className="sectionhead">
              <h3>{name}</h3>
              <Button variant="primary" onClick={() => restore(r, key)}>
                Restore
              </Button>
            </div>
            <p style={{ margin: 0 }}>
              {registry[r.config.id][0]} · {r.cursor} steps · {revisions.length}{" "}
              versions
            </p>
            {!short && (
              <>
                <div className="row flex-wrap">
                  <Button
                    onClick={() => {
                      const n = prompt("Experiment name", name)?.trim();
                      if (n) void attempt(() => rename(key, n.slice(0, 80)));
                    }}
                  >
                    Rename
                  </Button>
                  <Button
                    onClick={() => attempt(() => save(r, name + " copy"))}
                  >
                    Duplicate
                  </Button>
                  <Button
                    onClick={() =>
                      download(
                        r.config.id + ".json",
                        JSON.stringify({ ...r, version: 1 }),
                        "application/json",
                      )
                    }
                  >
                    Export for sharing
                  </Button>
                  <Button
                    onClick={() => {
                      if (confirm("Delete all versions of this experiment?"))
                        void attempt(() => remove(key));
                    }}
                  >
                    Delete
                  </Button>
                </div>
                <details>
                  <summary>Version history</summary>
                  <div className="row flex-wrap mt-2">
                    {revisions.map((v, i) => (
                      <Button key={i} onClick={() => restore(v, key)}>
                        Restore v{i + 1}
                      </Button>
                    ))}
                  </div>
                </details>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Personal({ section }: { section: string }) {
  const dlDone = useLocal("deep").split(",").filter(Boolean);
  const mlDone = useLocal("course").split(",").filter(Boolean);
  const readLessons = useLocal("readLessons").split(",").filter(Boolean);
  const reviews = useLocal("review").split(",");
  const reasoned = useLocal("reasoned").split(",").filter(Boolean);
  const lastLesson = useLocal("lastLesson");
  const recent = list(useLocal("recent")),
    done = list(useLocal("done")),
    rawStars = useLocal("stars").split(",").filter(Boolean),
    challenges = list(useLocal("challenges")),
    next = ids.find((v) => !done.includes(v)) || "linear";

  const mlPracticed = course.filter((l) => mlDone.includes(l.id)).length;
  const dlPracticed = deep.filter((l) => dlDone.includes(l.id)).length;

  const links = (items: Id[], tab = "") => (
    <div className="listlinks">
      {items.map((a) => (
        <Link key={a} href={"/learn/" + a + tab}>
          {registry[a][0]}{" "}
          {tab === "#Practice" && challenges.includes(a) ? "✓" : ""}
          <ArrowRight size={16} />
        </Link>
      ))}
    </div>
  );

  if (section === "notes")
    return (
      <>
        <h2>Bookmarks</h2>
        {rawStars.length ? (
          <div className="listlinks">
            {rawStars.map((slug) => {
              const isAlg = (ids as readonly string[]).includes(slug);
              const isDl = deep.some((l) => l.id === slug);
              const isMl = course.some((l) => l.id === slug);
              const href = isAlg
                ? `/learn/${slug}`
                : isDl
                  ? `/deep/${slug}`
                  : isMl
                    ? `/course/${slug}`
                    : `/learn/${slug}`;
              const label = isAlg
                ? registry[slug as Id][0]
                : deep.find((l) => l.id === slug)?.title ||
                  course.find((l) => l.id === slug)?.title ||
                  slug;
              return (
                <Link key={slug} href={href}>
                  <span>{label}</span>
                  <ArrowRight size={16} />
                </Link>
              );
            })}
          </div>
        ) : (
          <p>Bookmark any lesson or workspace to find it here.</p>
        )}
        <h2>Local notes</h2>
        <div className="cards">
          {ids.map((id) => (
            <Note id={id} key={id} />
          ))}
        </div>
      </>
    );

  if (section === "practice")
    return (
      <>
        <div className="box" style={{ padding: "18px 20px" }}>
          <p style={{ margin: 0 }}>
            Meet a target using the model’s actual outputs. {challenges.length}{" "}
            of {ids.length} algorithm challenges completed on this device.
          </p>
        </div>
        {links(ids, "#Practice")}
      </>
    );

  if (section === "settings")
    return (
      <div className="stack box" style={{ padding: "22px" }}>
        <div className="sectionhead">
          <div>
            <strong>Appearance</strong>
            <p style={{ margin: "4px 0 0", fontSize: "13.5px" }}>
              Choose Midnight Studio (Dark), Learning Studio (Light), or match
              your system.
            </p>
          </div>
          <Appearance />
        </div>
        <hr />
        <p style={{ margin: 0 }}>
          Experiments are stored in IndexedDB. Progress, bookmarks, theme and
          notes are stored in this browser. Export your experiments before
          clearing browser data.
        </p>
        <h3>Training shortcuts</h3>
        <p style={{ margin: 0 }}>
          With focus outside a control, use Space to play or pause, ← and → to
          navigate iterations, and Escape to exit fullscreen. Press Ctrl or ⌘ +
          K to search.
        </p>
      </div>
    );

  const continueHref = lastLesson || "/learn/" + (recent[0] || next);
  const continueTitle =
    deep.find((l) => lastLesson === "/deep/" + l.id)?.title ||
    course.find((l) => lastLesson === "/course/" + l.id)?.title ||
    registry[recent[0] || next][0];

  const unfinishedDl = deep.find((l) => !dlDone.includes(l.id));
  const unfinishedMl = course.find((l) => !mlDone.includes(l.id));

  return (
    <div className="stack" style={{ gap: "22px" }}>
      <div className="courseHero">
        <div className="courseHeroMain">
          <span className="pillBadge">
            <Sparkles size={13} /> Continue Learning
          </span>
          <h2
            style={{ marginTop: "12px", marginBottom: "6px", fontSize: "28px" }}
          >
            {continueTitle}
          </h2>
          <p style={{ margin: 0 }}>
            {readLessons.length} read · {done.length} of {ids.length} algorithm
            workspaces completed · {mlPracticed} ML practiced · {dlPracticed} DL
            practiced
          </p>
          <div className="row flex-wrap mt-4">
            <Link className="btn primary" href={continueHref}>
              {recent.length || lastLesson
                ? "Continue learning"
                : "Start learning"}
              <ArrowRight size={16} />
            </Link>
            <Link className="btn outlineBtn" href="/roadmap">
              ML Roadmap
            </Link>
            <Link className="btn outlineBtn" href="/deep">
              DL Roadmap
            </Link>
          </div>
        </div>
        <div className="row flex-wrap" style={{ gap: "18px" }}>
          <div className="stack" style={{ alignItems: "center", gap: "6px" }}>
            <ProgressRing
              value={mlPracticed}
              max={course.length}
              size={80}
              stroke={6}
            />
            <small className="eyebrow">ML Track</small>
          </div>
          <div className="stack" style={{ alignItems: "center", gap: "6px" }}>
            <ProgressRing
              value={dlPracticed}
              max={deep.length}
              size={80}
              stroke={6}
            />
            <small className="eyebrow">DL Track</small>
          </div>
        </div>
      </div>

      <div className="split">
        <div className="box stack" style={{ padding: "20px" }}>
          <h3>Module Progress</h3>
          <div className="stack" style={{ gap: "10px" }}>
            {[...tracks, ...deepGroups].map((g, index) => {
              const dlGroup = index >= tracks.length;
              const count = g.lessons.filter((l) =>
                (dlGroup ? dlDone : mlDone).includes(l.id),
              ).length;
              return (
                <div key={g.title} className="stack" style={{ gap: "4px" }}>
                  <div
                    className="row"
                    style={{
                      justifyContent: "space-between",
                      fontSize: "13px",
                    }}
                  >
                    <span>
                      {dlGroup ? "DL" : "ML"} · {g.title}
                    </span>
                    <code>
                      {count} / {g.lessons.length}
                    </code>
                  </div>
                  <div className="railProgressBar" style={{ marginTop: 0 }}>
                    <div
                      className="railProgressFill"
                      style={{ width: `${(count / g.lessons.length) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <Link className="link" href="/deep">
              Deep Learning modules →
            </Link>
          </div>
        </div>

        <div className="box stack" style={{ padding: "20px" }}>
          <h3>Practice review</h3>
          <p>{reasoned.length} concept checks solved</p>
          {[...course, ...deep].map((l) => {
            const path =
              (deep.some((d) => d === l) ? "/deep/" : "/course/") + l.id;
            return reviews.includes(path) ? (
              <Link className="lessonRow" key={path} href={path + "#reasoning"}>
                Retry · {l.title}
                <ArrowRight size={15} />
              </Link>
            ) : null;
          })}
          <h3>Unfinished &amp; Recent Activity</h3>
          <div className="stack" style={{ gap: "10px" }}>
            {unfinishedMl && (
              <Link href={"/course/" + unfinishedMl.id} className="lessonRow">
                <Clock size={16} style={{ color: "var(--cyan)" }} />
                <div>
                  <strong>Next ML: {unfinishedMl.title}</strong>
                  <p>{unfinishedMl.chapter}</p>
                </div>
                <ArrowRight size={15} />
              </Link>
            )}
            {unfinishedDl && (
              <Link href={"/deep/" + unfinishedDl.id} className="lessonRow">
                <Clock size={16} style={{ color: "var(--accent)" }} />
                <div>
                  <strong>Next DL: {unfinishedDl.title}</strong>
                  <p>{unfinishedDl.chapter}</p>
                </div>
                <ArrowRight size={15} />
              </Link>
            )}
            {recent.length > 0 && (
              <div className="stack" style={{ gap: "6px" }}>
                <small className="eyebrow">Recently explored labs</small>
                {links(recent.slice(0, 3))}
              </div>
            )}
            {rawStars.length > 0 && (
              <Link className="link" href="/notes">
                <Bookmark size={14} /> {rawStars.length} bookmarked item
                {rawStars.length === 1 ? "" : "s"} →
              </Link>
            )}
            <Link className="link" href="/practice">
              <CheckCircle2 size={14} /> {challenges.length} of {ids.length} lab
              challenges solved →
            </Link>
          </div>
        </div>
      </div>

      <div className="sectionhead">
        <h2>Saved experiments</h2>
        <Link href="/saved">Manage →</Link>
      </div>
      <SavedList short />
    </div>
  );
}

function Note({ id }: { id: Id }) {
  const note = useLocal("note-" + id);
  return (
    <Link href={"/learn/" + id + "#Notes"} className="card">
      <strong>{registry[id][0]}</strong>
      <p>{note || "Add a note →"}</p>
    </Link>
  );
}

export function MathPage() {
  const [x, setX] = useState(2),
    [y, setY] = useState(-1),
    r = linearStats(generate("Linear"), x, y);
  return (
    <>
      <div className="split">
        <div className="box stack" style={{ padding: "20px" }}>
          <h2>Explore a vector</h2>
          <Range label="x" value={x} onChange={setX} />
          <Range label="y" value={y} onChange={setY} />
          <svg viewBox="0 0 240 240" style={{ maxHeight: 270 }}>
            <path d="M0 120h240M120 0v240" stroke="var(--muted)" />
            <path
              d={"M120 120l" + 20 * x + " " + -20 * y}
              stroke="var(--amber)"
              strokeWidth="3"
            />
            <circle
              cx={120 + x * 20}
              cy={120 - y * 20}
              r="5"
              fill="var(--cyan)"
            />
          </svg>
          <code>
            ‖v‖ = √(x² + y²) ≈ {num(Math.hypot(x, y))} · v · (1, 2) ={" "}
            {num(x + 2 * y)}
          </code>
        </div>
        <div className="box stack" style={{ padding: "20px" }}>
          <h2>From vectors to gradients</h2>
          <p>
            Interpret your two coordinates as a slope and intercept. For a row
            with input t, the prediction is their dot product with (t, 1). Here
            is the average loss on 36 seeded points.
          </p>
          <pre>
            MSE = {num(r.loss)}
            {"\n"}∇L = ({num(r.dw)}, {num(r.db)})
          </pre>
          <p>
            Try moving each coordinate in the direction opposite its gradient. A
            sufficiently small move decreases the loss.
          </p>
          <Link className="link" href="/learn/descent">
            Inspect the loss landscape →
          </Link>
        </div>
      </div>
      <article
        className="prose"
        style={{ width: "100%", maxWidth: 760, margin: "36px auto" }}
      >
        <Vectors />
      </article>
    </>
  );
}
