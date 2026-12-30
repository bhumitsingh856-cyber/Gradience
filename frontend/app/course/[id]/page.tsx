import { notFound } from "next/navigation";
import { course } from "@/content/fundamentals/course";
import Lesson from "@/components/Course";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const i = course.findIndex((l) => l.id === id);
  if (i < 0) notFound();
  return <Lesson key={id} i={i} />;
}
