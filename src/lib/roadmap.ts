import { prisma } from "@/lib/prisma";

type LessonView =
  | { id: string; title: string; status: "locked" }
  | {
      id: string;
      title: string;
      status: "unlocked" | "completed";
      description: string | null;
      masteryGoalPct: number;
      videoUrl: string | null;
      iDoUrl: string | null;
      weDoUrl: string | null;
      youDoUrl: string | null;
      bestScore: number | null;
    };

export async function getStudentRoadmap(studentId: string) {
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return [];

  const cycles = await prisma.cycle.findMany({ orderBy: { number: "asc" } });

  const groupCurricula = await prisma.groupCurriculum.findMany({
    where: { groupId: student.groupId },
    include: {
      subject: true,
      cycle: true,
      lessons: {
        orderBy: { orderIndex: "asc" },
        include: { progress: { where: { studentId: student.id } } },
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

        if (isCompleted || isUnlocked) {
          return {
            id: lesson.id,
            title: lesson.title,
            status: isCompleted ? "completed" : "unlocked",
            description: lesson.description,
            masteryGoalPct: lesson.masteryGoalPct,
            videoUrl: lesson.videoUrl,
            iDoUrl: lesson.iDoUrl,
            weDoUrl: lesson.weDoUrl,
            youDoUrl: lesson.youDoUrl,
            bestScore: progress?.bestScore ?? null,
          };
        }
        return { id: lesson.id, title: lesson.title, status: "locked" };
      });

      return { subjectName: gc.subject.name, lessons };
    });

    return { cycleNumber: cycle.number, subjects };
  });
}