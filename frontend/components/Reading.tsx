"use client";
import Link from "next/link";
import { Fragment } from "react";
import { useEffect, useRef, useState } from "react";
import { tracks } from "@/content/fundamentals/course";
import { groups } from "@/content/deep/path";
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
  const done = useLocal(dl ? "deep" : "course").split(",");
  return (
    <aside className="indexRail">
      <details className="railToggle" open>
        <summary>Curriculum</summary>
        <div className="switchTrack">
          <Link href="/roadmap" aria-current={!dl ? "true" : undefined}>
            ML
          </Link>
          <Link href="/deep" aria-current={dl ? "true" : undefined}>
            DL
          </Link>
        </div>
        {(dl ? groups : tracks).map((g, j) => (
          <details key={g.title} open={g.lessons.some((l) => l.id === id)}>
            <summary>
              <span>{String(j + 1).padStart(2, "0")}</span> {g.title}
            </summary>
            {g.lessons.map((l, i) => (
              <Fragment key={l.id}>
                {g.lessons[i - 1]?.chapter !== l.chapter && (
                  <small className="block mt-3">{l.chapter}</small>
                )}
                <Link
                  prefetch={false}
                  aria-current={l.id === id ? "page" : undefined}
                  href={(dl ? "/deep/" : "/course/") + l.id}
                >
                  <span
                    aria-label={done.includes(l.id) ? "Practiced" : undefined}
                  >
                    {done.includes(l.id) ? "✓" : i + 1}
                  </span>
                  {l.title}
                </Link>
              </Fragment>
            ))}
          </details>
        ))}
      </details>
    </aside>
  );
}
export function Outline({
  next,
  href,
  children,
}: {
  next?: string;
  href?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [items, set] = useState<string[][]>([]);
  useEffect(() => {
    const rail = ref.current!,
      article = rail.parentElement!.querySelector("article")!;
    const populate = () => {
      const headings = article.querySelectorAll(
        ":scope > h2:not(#knowledge-check)",
      );
      if (headings[1]) headings[1].id = "calculation";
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
            Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)),
          ),
        ),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(article);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <aside className="outlineRail" ref={ref}>
      <details open>
        <summary>On this page</summary>
        {items.map(([id, title]) => (
          <a key={id} href={"#" + id}>
            {title}
          </a>
        ))}
        {next && href && (
          <Link href={href}>
            <small>Up next</small>
            {next} →
          </Link>
        )}
      </details>
      {children}
    </aside>
  );
}
