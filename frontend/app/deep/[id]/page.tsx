import Lesson from "@/components/Course";
import { deep } from "@/content/deep/path";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    i = deep.findIndex((l) => l.id === id);
  if (i < 0) notFound();
  return <Lesson key={id} i={i} dl />;
}
