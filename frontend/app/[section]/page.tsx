import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/Section";
const pages: Record<string, string> = {
  advanced: "Advanced labs",
  dashboard: "Learning dashboard",
  algorithms: "Explore algorithms",
  roadmap: "Learning path",
  math: "Mathematics explorer",
  playground: "ML playground",
  datasets: "Dataset studio",
  compare: "Compare models",
  tutor: "AI Tutor",
  practice: "Practice & challenges",
  saved: "Saved experiments",
  notes: "Bookmarks & notes",
  settings: "Settings",
  code: "Code laboratory",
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
    tutor: ["dashboard", "roadmap"],
  };
  const area = ["datasets", "compare", "code", "advanced"].includes(section)
    ? "Laboratory"
    : ["dashboard", "saved", "settings", "notes"].includes(section)
      ? "My learning"
      : "Textbook";
  return (
    <main className="page wrap stack" data-section={section}>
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
              {pages[target]} ↗
            </Link>
          ))}
        </div>
      </div>
      <Section section={section} />
    </main>
  );
}
