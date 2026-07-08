import { prisma } from "@/lib/prisma";

interface CreateLessonInput {
  subjectId: string;
  title: string;
  orderIndex: number;
  videoUrl?: string | null;
  iDoUrl?: string | null;
  weDoUrl?: string | null;
  youDoUrl?: string | null;
  targets: { groupId: string; cycleId: string }[];
}

export async function createLessonForTargets(input: CreateLessonInput) {
  for (const target of input.targets) {
    const groupCurriculum = await prisma.groupCurriculum.upsert({
      where: {
        groupId_cycleId_subjectId: {
          groupId: target.groupId,
          cycleId: target.cycleId,
          subjectId: input.subjectId,
        },
      },
      update: {},
      create: {
        groupId: target.groupId,
        cycleId: target.cycleId,
        subjectId: input.subjectId,
      },
    });

    await prisma.lesson.upsert({
      where: {
        groupCurriculumId_orderIndex: {
          groupCurriculumId: groupCurriculum.id,
          orderIndex: input.orderIndex,
        },
      },
      update: {
        title: input.title,
        videoUrl: input.videoUrl ?? null,
        iDoUrl: input.iDoUrl ?? null,
        weDoUrl: input.weDoUrl ?? null,
        youDoUrl: input.youDoUrl ?? null,
      },
      create: {
        groupCurriculumId: groupCurriculum.id,
        title: input.title,
        orderIndex: input.orderIndex,
        videoUrl: input.videoUrl ?? null,
        iDoUrl: input.iDoUrl ?? null,
        weDoUrl: input.weDoUrl ?? null,
        youDoUrl: input.youDoUrl ?? null,
      },
    });
  }
}