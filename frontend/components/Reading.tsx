"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Circle,
  PlayCircle,
  Rocket,
  FileText,
  Play,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { tracks } from "@/content/fundamentals/course";
import { groups } from "@/content/deep/path";
import { reading } from "@/content/reading";
import { useLocal } from "@/lib/local";

export function useRails() {
  useEffect(() => {
    const query = matchMedia("(max-width:1140px)");
    const adapt = () =>
      document
        .querySelectorAll<HTMLDetailsElement>(
          ".railToggle,.outlineRail>details,details.indexRail",
        )
        .forEach((el) => (el.open = !query.matches));
    adapt();
    query.addEventListener("change", adapt);
    return () => query.removeEventListener("change", adapt);
  }, []);
}

export function Index({ dl, id }: { dl: boolean; id: string }) {
  useRails();
  const done = useLocal(dl ? "deep" : "course")
    .split(",")
    .filter(Boolean);
  const modules: {
    title: string;
    lessons: { id: string; title: string; chapter: string }[];
  }[] = dl ? groups : tracks;
  const allLessons = modules.flatMap((g) => g.lessons);
  const completedCount = allLessons.filter((l) => done.includes(l.id)).length;
  const pct = allLessons.length
    ? Math.round((completedCount / allLessons.length) * 100)
    : 0;

  const activeModuleIdx = modules.findIndex((g) =>
    g.lessons.some((l) => l.id === id),
  );
  const milestoneModule =
    modules.find((g) => g.lessons.some((l) => !done.includes(l.id))) ||
    modules[activeModuleIdx];
  const milestoneLeft = milestoneModule
    ? milestoneModule.lessons.filter((l) => !done.includes(l.id)).length
    : 0;

  return (
    <aside className="indexRail" aria-label="Curriculum sidebar">
      <details className="railToggle" open>
        <summary>
          <span>Curriculum</span>
          <ChevronRight size={14} />
        </summary>
        <div className="switchTrack">
          <Link href="/roadmap" aria-current={!dl ? "true" : undefined}>
            ML
          </Link>
          <Link href="/deep" aria-current={dl ? "true" : undefined}>
            DL
          </Link>
        </div>

        <div className="railProgress">
          <div
            className="row"
            style={{ justifyContent: "space-between", fontSize: "12px" }}
          >
            <strong>{pct}%</strong>
            <span style={{ color: "var(--muted)" }}>
              {completedCount} / {allLessons.length} lessons
            </span>
          </div>
          <div className="railProgressBar">
            <div className="railProgressFill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {modules.map((g, j) => {
          const modDone = g.lessons.every((l) => done.includes(l.id));
          return (
            <details key={g.title} open={g.lessons.some((l) => l.id === id)}>
              <summary>
                <span
                  style={{
                    color: "var(--cyan-text)",
                    fontFamily: "var(--mono)",
                  }}
                >
                  {j + 1}.
                </span>
                <span className="grow">{g.title}</span>
                {modDone && (
                  <Check size={14} style={{ color: "var(--green)" }} />
                )}
              </summary>
              {g.lessons.map((l, i) => {
                const isDone = done.includes(l.id);
                const isCurrent = l.id === id;
                return (
                  <Fragment key={l.id}>
                    {g.lessons[i - 1]?.chapter !== l.chapter && (
                      <small
                        className="eyebrow block mt-3 mb-1"
                        style={{ fontSize: "10px" }}
                      >
                        {l.chapter}
                      </small>
                    )}
                    <Link
                      prefetch={false}
                      aria-current={isCurrent ? "page" : undefined}
                      href={(dl ? "/deep/" : "/course/") + l.id}
                    >
                      <span
                        className="numBadge"
                        aria-label={isDone ? "Practiced" : undefined}
                        style={{
                          color: isCurrent
                            ? "#ffffff"
                            : isDone
                              ? "var(--green)"
                              : "var(--muted)",
                        }}
                      >
                        {isDone ? (
                          <Check size={13} />
                        ) : isCurrent ? (
                          <PlayCircle size={13} />
                        ) : (
                          <Circle size={11} />
                        )}
                      </span>
                      <span className="grow">{l.title}</span>
                    </Link>
                  </Fragment>
                );
              })}
            </details>
          );
        })}

        {milestoneModule && (
          <div className="milestoneCard">
            <div className="row" style={{ gap: "7px", color: "var(--accent)" }}>
              <Rocket size={15} />
              <strong style={{ fontSize: "12.5px", color: "var(--ink)" }}>
                Next Milestone
              </strong>
            </div>
            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
              Complete {milestoneModule.title}
            </span>
            <code style={{ fontSize: "11.5px" }}>
              {milestoneLeft === 0
                ? "Module completed!"
                : `${milestoneLeft} lesson${milestoneLeft === 1 ? "" : "s"} remaining`}
            </code>
          </div>
        )}
      </details>
    </aside>
  );
}

export function Outline({
  next,
  href,
  topics,
  children,
}: {
  next?: string;
  href?: string;
  topics?: string[];
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [drawer, toggle] = useState(false);
  const [items, set] = useState<string[][]>([]);

  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", close);
    const rail = ref.current!,
      article = rail.parentElement!.querySelector("article")!;
    const populate = () => {
      const headings = article.querySelectorAll(
        ":scope > h2:not(#knowledge-check)",
      );
      const math =
        Array.from(headings).find((h) =>
          h.textContent?.includes("Layer-by-Layer Calculation"),
        ) ?? headings[1];
      if (math) math.id = "calculation";
      const code = article.querySelector(":scope > pre");
      if (code) code.id = "implementation";
      const nodes = Array.from(
        article.querySelectorAll<HTMLElement>(
          ":scope > h2, :scope > .further, :scope > form",
        ),
      );
      set(
        nodes.map((node, i) => {
          if (!node.id) {
            let index = i;
            while (document.getElementById("section-" + index)) index++;
            node.id = "section-" + index;
          }
          return [
            node.id,
            node.matches("h2")
              ? node.innerText
              : node.matches("form")
                ? "Check your work"
                : "Resources",
          ];
        }),
      );
    };
    populate();
    const observer = new MutationObserver(populate);
    observer.observe(article, { childList: true });
    const update = () => {
      const rect = article.getBoundingClientRect();
      rail.style.setProperty(
        "--read",
        String(
          Math.min(
            1,
            Math.max(0.1, -rect.top / Math.max(1, rect.height - innerHeight)),
          ),
        ),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(article);
    return () => {
      window.removeEventListener("keydown", close);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <>
      {" "}
      <button
        className="btn outlineBtn companionToggle"
        aria-controls="study-companion"
        aria-expanded={drawer}
        onClick={() => toggle(!drawer)}
      >
        {drawer ? "Close" : "Tutor & outline"}
      </button>{" "}
      <aside
        id="study-companion"
        data-open={drawer}
        className="outlineRail"
        ref={ref}
        aria-label="Lesson companion rail"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) toggle(false);
        }}
      >
        {children}

        <details open className="railCard">
          <summary>On this page</summary>
          <div className="stack" style={{ gap: "2px" }}>
            {items.map(([id, title]) => (
              <a key={id} href={"#" + id}>
                <span
                  style={{
                    width: "5px",
                    height: "5px",
                    borderRadius: "50%",
                    background: "var(--accent)",
                    flexShrink: 0,
                  }}
                />
                <span>{title}</span>
              </a>
            ))}
          </div>
          {next && href && (
            <Link
              href={href}
              style={{
                marginTop: "10px",
                paddingTop: "10px",
                borderTop: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "2px",
              }}
            >
              <small className="eyebrow" style={{ fontSize: "10px" }}>
                Up next
              </small>
              <span style={{ color: "var(--ink)", fontWeight: 600 }}>
                {next} →
              </span>
            </Link>
          )}
        </details>

        {topics && topics.length > 0 && (
          <div className="railCard stack" style={{ gap: "8px" }}>
            <span className="eyebrow">Quick Resources</span>
            {topics.map((k) => {
              const entry = reading[k];
              if (!entry) return null;
              const [author, type, title, , url] = entry;
              return (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: "8px 10px",
                    borderRadius: "10px",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {type === "Video" ? (
                    <Play size={14} style={{ color: "#f87171" }} />
                  ) : type === "Paper" ? (
                    <FileText size={14} style={{ color: "var(--cyan)" }} />
                  ) : (
                    <BookOpen size={14} style={{ color: "var(--green)" }} />
                  )}
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "12.5px",
                        fontWeight: 600,
                        color: "var(--ink)",
                      }}
                    >
                      {author}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                      {title}
                    </div>
                  </div>
                  <ExternalLink size={12} />
                </a>
              );
            })}
          </div>
        )}
      </aside>
    </>
  );
}
