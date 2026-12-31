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
import { course } from "@/content/fundamentals/course";
import { deep } from "@/content/deep/path";
import { Curriculum } from "./Course";
import { units } from "@/content/fundamentals/path";
import { Cards } from "@/components/Cards";
import { Button } from "@/components/ui";
import { Range } from "@/components/ui/Range";
import { Appearance } from "@/components/layout/Shell";
import { ArrowRight } from "lucide-react";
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
      <Link className="link" href="/deep">
        Switch to Deep Learning →
      </Link>
      <Curriculum />
      <h2>Module reviews and algorithm labs</h2>
      {units.map(([name, topic, body, items, q, choices, correct], i) => (
        <details className="box" key={name} open={i === 0}>
          <summary>
            {String(i + 1).padStart(2, "0")}　{name}{" "}
            {done.includes("m" + i) ? "✓" : ""}
          </summary>
          <div className="stack mt-5">
            <small>{i ? "Builds on " + units[i - 1][0] : "Start here"}</small>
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
        <label>
          Import experiment JSON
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
          <div className="box stack" key={key}>
            <div className="sectionhead">
              <h3>{name}</h3>
              <Button onClick={() => restore(r, key)}>Restore</Button>
            </div>
            <p>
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
                  {revisions.map((v, i) => (
                    <Button key={i} onClick={() => restore(v, key)}>
                      Restore v{i + 1}
                    </Button>
                  ))}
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
  const dl = useLocal("deep").split(",");
  const practiced = useLocal("course").split(",");
  const recent = list(useLocal("recent")),
    done = list(useLocal("done")),
    stars = list(useLocal("stars")),
    challenges = list(useLocal("challenges")),
    next = ids.find((v) => !done.includes(v)) || "linear";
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
        {stars.length ? (
          links(stars)
        ) : (
          <p>Bookmark a workspace to find it here.</p>
        )}
        <h2>Local notes</h2>
        {ids.map((id) => (
          <Note id={id} key={id} />
        ))}
      </>
    );
  if (section === "practice")
    return (
      <>
        <p>
          Meet a target using the model’s actual outputs. {challenges.length} of{" "}
          {ids.length} completed on this device.
        </p>
        {links(ids, "#Practice")}
      </>
    );
  if (section === "settings")
    return (
      <div className="stack box">
        <div className="sectionhead">
          Switch appearance
          <Appearance />
        </div>
        <p>
          Experiments are stored in IndexedDB. Progress, bookmarks, theme and
          notes are stored in this browser. Export your experiments before
          clearing browser data.
        </p>
        <h3>Training shortcuts</h3>
        <p>
          With focus outside a control, use Space to play or pause, ← and → to
          navigate iterations, and Escape to exit fullscreen. Press Ctrl or ⌘ +
          K to search.
        </p>
      </div>
    );
  return (
    <>
      <div className="box sectionhead">
        <div>
          <small>
            {done.length} of {ids.length} lessons completed
          </small>
          <h2 className="mt-3">{registry[recent[0] || next][0]}</h2>
        </div>
        <Link className="btn primary" href={"/learn/" + (recent[0] || next)}>
          {recent.length ? "Continue learning" : "Start learning"}
          <ArrowRight />
        </Link>
      </div>
      <div className="split">
        <div className="stack">
          <h3>Curriculum progress</h3>
          <Link className="link" href="/deep">
            Deep Learning · {deep.filter((l) => dl.includes(l.id)).length} of{" "}
            {deep.length} practiced →
          </Link>
          <Link className="link" href="/roadmap">
            Machine Learning ·{" "}
            {course.filter((l) => practiced.includes(l.id)).length} of{" "}
            {course.length} practiced →
          </Link>
          <Link className="link" href="/ensembles">
            Ensemble learning →
          </Link>
          <h3>Recently explored</h3>
          {recent.length ? (
            links(recent.slice(0, 4))
          ) : (
            <p>Open a lesson to start your history.</p>
          )}
          <h3>Bookmarks</h3>
          {stars.length ? (
            links(stars)
          ) : (
            <Link className="link" href="/notes">
              Organize notes and bookmarks
            </Link>
          )}
        </div>
        <div className="stack">
          <h3>Recommended next</h3>
          {links([next])}
          <Link href="/roadmap" className="link">
            Learning roadmap →
          </Link>
          <Link href="/practice" className="link">
            Practice challenges →
          </Link>
        </div>
      </div>
      <div className="sectionhead">
        <h2>Saved experiments</h2>
        <Link href="/saved">Manage →</Link>
      </div>
      <SavedList short />
    </>
  );
}
function Note({ id }: { id: Id }) {
  const note = useLocal("note-" + id);
  return (
    <Link href={"/learn/" + id + "#Notes"} className="box stack">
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
        <div className="box stack">
          <h2>Explore a vector</h2>
          <Range label="x" value={x} onChange={setX} />
          <Range label="y" value={y} onChange={setY} />
          <svg viewBox="0 0 240 240" style={{ maxHeight: 270 }}>
            <path d="M0 120h240M120 0v240" stroke="var(--muted)" />
            <path
              d={"M120 120l" + 20 * x + " " + -20 * y}
              stroke="#f5a524"
              strokeWidth="3"
            />
            <circle cx={120 + x * 20} cy={120 - y * 20} r="5" fill="#46b992" />
          </svg>
          <code>
            ‖v‖ = √(x² + y²) ≈ {num(Math.hypot(x, y))} · v · (1, 2) ={" "}
            {num(x + 2 * y)}
          </code>
        </div>
        <div className="box stack">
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
