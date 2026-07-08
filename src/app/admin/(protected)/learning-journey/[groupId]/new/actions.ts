"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createLessonForTargets } from "@/lib/lessons";

export async function createLessonAction(formData: FormData) {
  const currentGroupId = formData.get("currentGroupId") as string;
  const cycleId = formData.get("cycleId") as string;
  let subjectId = formData.get("subjectId") as string;
  const newSubjectName = (formData.get("newSubjectName") as string)?.trim();
  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || null;
  const orderIndex = Number(formData.get("orderIndex"));
  const videoUrl = (formData.get("videoUrl") as string) || null;
  const iDoUrl = (formData.get("iDoUrl") as string) || null;
  const weDoUrl = (formData.get("weDoUrl") as string) || null;
  const youDoUrl = (formData.get("youDoUrl") as string) || null;

  if (subjectId === "__new__" && newSubjectName) {
  const existingSubject = await prisma.subject.findUnique({ where: { name: newSubjectName } });
  subjectId = existingSubject
    ? existingSubject.id
    : (await prisma.subject.create({ data: { name: newSubjectName } })).id;
}
  const additionalGroupIds = formData.getAll("additionalGroupIds") as string[];
  const additionalCycleIds = formData.getAll("additionalCycleIds") as string[];

  const allGroupIds = [currentGroupId, ...additionalGroupIds];
  const allCycleIds = [cycleId, ...additionalCycleIds];

  const targets = allGroupIds.flatMap((groupId) =>
    allCycleIds.map((cycleId) => ({ groupId, cycleId }))
  );

  await createLessonForTargets({ subjectId, title, description, orderIndex, videoUrl, iDoUrl, weDoUrl, youDoUrl, targets });
  redirect(`/admin/learning-journey/${currentGroupId}`);
}