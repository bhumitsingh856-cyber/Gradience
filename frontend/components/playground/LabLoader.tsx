"use client";
import dynamic from "next/dynamic";
import type { Id } from "@/algorithms";
const Workspace = dynamic(() => import("@/components/playground/Workspace"), {
  ssr: false,
  loading: () => (
    <div className="wrap page">
      <p role="status">Preparing experiment…</p>
    </div>
  ),
});
export default function LabLoader({
  id,
  standalone,
}: {
  id: Id;
  standalone?: boolean;
}) {
  return <Workspace key={id} id={id} standalone={standalone} />;
}
