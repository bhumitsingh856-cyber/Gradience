import { notFound } from "next/navigation";
import { ids, type Id } from "@/algorithms";
import Workspace from "@/components/playground/LabLoader";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id as Id;
  if (!ids.includes(id)) notFound();
  return <Workspace key={id} id={id} />;
}
