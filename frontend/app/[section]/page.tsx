import { notFound } from "next/navigation";
import Section from "@/components/Section";
const pages: Record<string, string> = {
  advanced: "Advanced classifiers",
  dashboard: "Learning dashboard",
  algorithms: "Explore algorithms",
  roadmap: "Learning roadmap",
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
  if (!Object.hasOwn(pages, section)) notFound();if(section==='playground')return <Section section={section}/>;
  return (
    <main className="page wrap stack">
      <div>
        <div className="eyebrow">Gradience / Learn</div>
        <h1>{pages[section]}</h1>
      </div>
      <Section section={section} />
    </main>
  );
}
