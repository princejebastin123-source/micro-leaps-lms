import { prisma } from "@/lib/prisma";

type LessonView =
  | { id: string; title: string; status: "locked" }
  | {
      id: string;
      title: string;
      status: "unlocked" | "completed";
      masteryGoalPct: number;
      videoUrl: string | null;
      iDoUrl: string | null;
      weDoUrl: string | null;
      youDoUrl: string | null;
    };

export async function getStudentRoadmap(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { group: true },
  });
  if (!student) return [];

  const cycles = await prisma.cycle.findMany({ orderBy: { number: "asc" } });

  const groupCurricula = await prisma.groupCurriculum.findMany({
    where: { groupId: student.groupId },
    include: {
      subject: true,
      cycle: true,
      lessons: {
        orderBy: { orderIndex: "asc" },
        include: {
          progress: { where: { studentId: student.id } },
        },
      },
    },
  });

  return cycles.map((cycle) => {
    const subjectsForCycle = groupCurricula.filter((gc) => gc.cycleId === cycle.id);

    const subjects = subjectsForCycle.map((gc) => {
      let previousCompleted = true;

      const lessons: LessonView[] = gc.lessons.map((lesson) => {
        const progress = lesson.progress[0];
        const isCompleted = progress?.status === "completed";
        const isUnlocked = previousCompleted && !isCompleted;

        previousCompleted = isCompleted;

        if (isCompleted) {
          return {
            id: lesson.id,
            title: lesson.title,
            status: "completed",
            masteryGoalPct: lesson.masteryGoalPct,
            videoUrl: lesson.videoUrl,
            iDoUrl: lesson.iDoUrl,
            weDoUrl: lesson.weDoUrl,
            youDoUrl: lesson.youDoUrl,
          };
        }
        if (isUnlocked) {
          return {
            id: lesson.id,
            title: lesson.title,
            status: "unlocked",
            masteryGoalPct: lesson.masteryGoalPct,
            videoUrl: lesson.videoUrl,
            iDoUrl: lesson.iDoUrl,
            weDoUrl: lesson.weDoUrl,
            youDoUrl: lesson.youDoUrl,
          };
        }
        return { id: lesson.id, title: lesson.title, status: "locked" };
      });

      return { subjectName: gc.subject.name, lessons };
    });

    return { cycleNumber: cycle.number, subjects };
  });
}