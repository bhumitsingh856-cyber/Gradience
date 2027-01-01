"use client";
import dynamic from "next/dynamic";
import LabLoader from "@/components/playground/LabLoader";
import { useState } from "react";
import { preset, registry, ids, type Id } from "@/algorithms";
import { start } from "@/store";
import {
  Explorer,
  Roadmap,
  MathPage,
  Personal,
  SavedList,
} from "@/components/Library";

const Advanced = dynamic(() => import("@/components/playground/Advanced"), {
  ssr: false,
});
const Studio = dynamic(() => import("@/components/playground/Studio"), {
  ssr: false,
});
const Compare = dynamic(() => import("@/components/playground/Compare"), {
  ssr: false,
});
const Code = dynamic(() => import("@/components/playground/Code"), {
  ssr: false,
});
const Tutor = dynamic(() => import("@/components/playground/Tutor"), {
  ssr: false,
});
const ProjectsHub = dynamic(() => import("@/components/ProjectsHub"), {
  ssr: false,
});

export default function Section({ section }: { section: string }) {
  const [id, set] = useState<Id>("linear");
  switch (section) {
    case "algorithms":
      return <Explorer />;
    case "roadmap":
      return <Roadmap />;
    case "math":
      return <MathPage />;
    case "datasets":
      return <Studio />;
    case "projects":
      return <ProjectsHub />;
    case "playground":
      return (
        <>
          <div className="wrap row mt-4">
            <label htmlFor="lab-picker">Algorithm</label>
            <select
              id="lab-picker"
              value={id}
              onChange={(e) => {
                if (confirm("Switch models and start a new experiment?")) {
                  history.replaceState(null, "", "/playground");
                  set(e.target.value as Id);
                }
              }}
            >
              {ids.map((a) => (
                <option value={a} key={a}>
                  {registry[a][0]}
                </option>
              ))}
            </select>
          </div>
          <LabLoader id={id} standalone />
        </>
      );
    case "advanced":
      return <Advanced />;
    case "compare":
      return <Compare />;
    case "code":
      return (
        <div className="stack">
          <div className="row">
            <label htmlFor="code-picker">Algorithm</label>
            <select
              id="code-picker"
              aria-label="Algorithm"
              value={id}
              onChange={(e) => set(e.target.value as Id)}
            >
              {ids.map((v) => (
                <option key={v} value={v}>
                  {registry[v][0]}
                </option>
              ))}
            </select>
          </div>
          <Code key={id} run={start(preset(id))} />
        </div>
      );
    case "tutor":
      return <Tutor />;
    case "saved":
      return <SavedList />;
    default:
      return <Personal section={section} />;
  }
}
