"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function deleteLessonAction(formData: FormData) {
  const lessonId = formData.get("lessonId") as string;
  const groupId = formData.get("groupId") as string;
  await prisma.lesson.delete({ where: { id: lessonId } });
  revalidatePath(`/admin/learning-journey/${groupId}`);
}