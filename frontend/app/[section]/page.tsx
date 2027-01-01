import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/Section";

const pages: Record<string, string> = {
  advanced: "Advanced labs",
  dashboard: "My learning",
  algorithms: "Explore algorithms",
  roadmap: "Machine Learning",
  math: "Mathematics explorer",
  playground: "ML playground",
  datasets: "Dataset studio",
  compare: "Compare models",
  projects: "Guided projects",
  tutor: "AI Tutor",
  practice: "Practice & challenges",
  saved: "Saved experiments",
  notes: "Bookmarks & notes",
  settings: "Settings",
  code: "Python laboratory",
};

export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!Object.hasOwn(pages, section)) notFound();
  if (section === "playground") return <Section section={section} />;
  const related: Record<string, string[]> = {
    dashboard: ["saved", "notes", "settings"],
    notes: ["dashboard", "saved"],
    saved: ["dashboard", "datasets"],
    settings: ["dashboard", "notes"],
    datasets: ["compare", "playground"],
    compare: ["datasets", "advanced"],
    code: ["datasets", "playground"],
    advanced: ["playground", "compare"],
    math: ["algorithms", "code"],
    practice: ["roadmap", "algorithms"],
    algorithms: ["roadmap", "advanced"],
    projects: ["deep", "roadmap", "code"],
    tutor: ["dashboard", "roadmap"],
  };
  const area = ["datasets", "compare", "code", "advanced"].includes(section)
    ? "Playgrounds"
    : ["dashboard", "saved", "settings", "notes", "practice"].includes(section)
      ? "My Learning"
      : section === "projects"
        ? "Projects"
        : "Learn";
  return (
    <main className="page wrap stack" data-section={section}>
      {section !== "roadmap" && (
        <div className="sectionhead directoryHead">
          <div>
            <div className="eyebrow">
              <Link href="/">Gradience</Link> / {area}
            </div>
            <h1>{pages[section]}</h1>
          </div>
          <div className="row flex-wrap">
            {related[section]?.map((target) => (
              <Link key={target} href={"/" + target}>
                {pages[target] ||
                  (target === "deep" ? "Deep Learning" : target)}{" "}
                ↗
              </Link>
            ))}
          </div>
        </div>
      )}
      <Section section={section} />
    </main>
  );
}
