"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function updateLessonAction(formData: FormData) {
  const lessonId = formData.get("lessonId") as string;
  const groupId = formData.get("groupId") as string;

  await prisma.lesson.update({
    where: { id: lessonId },
    data: {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || null,
      orderIndex: Number(formData.get("orderIndex")),
      videoUrl: (formData.get("videoUrl") as string) || null,
      iDoUrl: (formData.get("iDoUrl") as string) || null,
      weDoUrl: (formData.get("weDoUrl") as string) || null,
      youDoUrl: (formData.get("youDoUrl") as string) || null,
    },
  });

  redirect(`/admin/learning-journey/${groupId}`);
}