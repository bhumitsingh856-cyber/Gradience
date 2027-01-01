"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocal } from "@/lib/local";
import { ids, registry } from "@/algorithms";
import { deep, groups as deepGroups } from "@/content/deep/path";
import { course, tracks as mlTracks } from "@/content/fundamentals/course";

export function Resume() {
  const href = useLocal("lastLesson");
  const label =
    deep.find((l) => href === "/deep/" + l.id)?.title ||
    course.find((l) => href === "/course/" + l.id)?.title;
  const id = ids.find((id) => href === "/learn/" + id);
  return label || id ? (
    <Link className="resumeCard" href={href}>
      <span>Resume · {label || (id && registry[id][0])}</span>
      <ArrowRight size={15} />
    </Link>
  ) : null;
}

function TrackIllustration({ deepTrack }: { deepTrack: boolean }) {
  if (!deepTrack) {
    return (
      <svg viewBox="0 0 140 100" aria-hidden="true" className="w-full h-auto">
        <defs>
          <linearGradient id="ml-curve" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff914a" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>

        <path
          d="M40 98 C38 34 106 77 108 2"
          fill="none"
          stroke="url(#ml-curve)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {[
          [22, 24, "#ff914a"],
          [34, 38, "#ff914a"],
          [26, 52, "#ff914a"],
          [48, 22, "#ff914a"],
          [44, 48, "#ff914a"],
          [60, 32, "#ff914a"],
          [38, 66, "#ff914a"],
          [68, 72, "var(--accent)"],
          [82, 62, "var(--accent)"],
          [94, 78, "var(--accent)"],
          [104, 48, "var(--accent)"],
          [116, 66, "var(--accent)"],
          [90, 42, "var(--accent)"],
          [112, 34, "var(--accent)"],
        ].map(([cx, cy, fill], i) => (
          <circle
            key={i}
            cx={cx as number}
            cy={cy as number}
            r="4"
            fill={fill as string}
            opacity="0.92"
          />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 140 100" aria-hidden="true" className="w-full h-auto">
      <defs>
        <linearGradient id="dl-plane-a" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="dl-plane-b" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {[0, 1, 2, 3, 4].map((i) => (
        <polygon
          key={i}
          points={[
            [6, 24],
            [50, 4],
            [50, 57],
            [6, 77],
          ]
            .map(([x, y]) => [x + i * 20, y + i * 5].join(","))
            .join(" ")}
          fill={i < 2 ? "url(#dl-plane-a)" : "url(#dl-plane-b)"}
          stroke={i < 2 ? "#c997ff" : "#8cecfe"}
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

export function Tracks() {
  const mlDone = useLocal("course").split(",").filter(Boolean);
  const dlDone = useLocal("deep").split(",").filter(Boolean);
  const mlPracticed = course.filter((l) => mlDone.includes(l.id)).length;
  const dlPracticed = deep.filter((l) => dlDone.includes(l.id)).length;

  const cards = [
    {
      href: "/roadmap",
      title: "Machine Learning",
      subtitle: "From data to scalable models",
      meta: `${course.length} Lessons · ${mlTracks.length} Modules`,
      practiced: mlPracticed,
      deepTrack: false,
    },
    {
      href: "/deep",
      title: "Deep Learning",
      subtitle: "Neural networks to generative AI",
      meta: `${deep.length} Lessons · ${deepGroups.length} Modules`,
      practiced: dlPracticed,
      deepTrack: true,
    },
  ];

  return (
    <section className="wrap atlases" aria-label="Learning tracks">
      {cards.map((c) => (
        <Link key={c.href} href={c.href} className="trackCard">
          <TrackIllustration deepTrack={c.deepTrack} />
          <div>
            <h2>{c.title}</h2>
            <p>{c.subtitle}</p>
            <div className="trackCardMeta">
              {c.meta}
              {c.practiced > 0 ? ` · ${c.practiced} practiced` : ""}
            </div>
          </div>
          <span className="trackArrow" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
        </Link>
      ))}
    </section>
  );
}
