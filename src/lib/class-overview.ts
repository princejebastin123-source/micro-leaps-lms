import { prisma } from "@/lib/prisma";
import { getCycleRoadmap } from "@/lib/roadmap";

export async function getTeacherGroups(teacherId: string) {
  const teacherGroups = await prisma.teacherGroup.findMany({
    where: { teacherId },
    include: { group: true },
  });
  return teacherGroups.map((tg) => tg.group);
}

export interface OverviewLesson {
  id: string;
  title: string;
  subjectName: string;
}

export interface OverviewCell {
  lessonId: string;
  status: "locked" | "unlocked" | "completed";
  bestScore: number | null;
}

export interface OverviewStudentRow {
  id: string;
  studentId: string;
  name: string;
  cells: OverviewCell[];
}

export async function getCycleSubjects(groupId: string, cycleNumber: number) {
  const cycle = await prisma.cycle.findUnique({ where: { number: cycleNumber } });
  if (!cycle) return [];

  const groupCurricula = await prisma.groupCurriculum.findMany({
    where: { groupId, cycleId: cycle.id },
    include: { subject: true },
    orderBy: { subject: { name: "asc" } },
  });

  return groupCurricula.map((gc) => gc.subject);
}

export async function getClassOverview(groupId: string, cycleNumber: number, subjectId: string) {
  const cycle = await prisma.cycle.findUnique({ where: { number: cycleNumber } });
  if (!cycle) return { lessons: [] as OverviewLesson[], students: [] as OverviewStudentRow[] };

  const groupCurricula = await prisma.groupCurriculum.findMany({
    where: { groupId, cycleId: cycle.id, subjectId },
    include: {
      subject: true,
      lessons: { orderBy: { orderIndex: "asc" } },
    },
  });

  const lessons: OverviewLesson[] = groupCurricula.flatMap((gc) =>
    gc.lessons.map((l) => ({ id: l.id, title: l.title, subjectName: gc.subject.name }))
  );
  const lessonIds = lessons.map((l) => l.id);

  const students = await prisma.student.findMany({
    where: { groupId },
    orderBy: { studentId: "asc" },
    include: {
      progress: { where: { lessonId: { in: lessonIds } } },
    },
  });

  const studentRows: OverviewStudentRow[] = students.map((s) => {
    const progressByLesson = new Map(s.progress.map((p) => [p.lessonId, p]));
    const cells: OverviewCell[] = [];

    for (const gc of groupCurricula) {
      let previousCompleted = true;
      for (const lesson of gc.lessons) {
        const progress = progressByLesson.get(lesson.id);
        const isCompleted = progress?.status === "completed";
        const isUnlocked = previousCompleted && !isCompleted;
        previousCompleted = isCompleted;

        cells.push({
          lessonId: lesson.id,
          status: isCompleted ? "completed" : isUnlocked ? "unlocked" : "locked",
          bestScore: progress?.bestScore ?? null,
        });
      }
    }

    return { id: s.id, studentId: s.studentId, name: s.name, cells };
  });

  return { lessons, students: studentRows };
}


export async function getStudentMasterySummary(studentId: string, cycleNumber: number) {
  const subjects = await getCycleRoadmap(studentId, cycleNumber);
  return subjects.map((s) => {
    const total = s.lessons.length;
    const completed = s.lessons.filter((l) => l.status === "completed").length;
    const scores = s.lessons
      .map((l) => (l.status !== "locked" ? l.bestScore : null))
      .filter((v): v is number => v !== null);
    const averageScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

    return { subjectName: s.subjectName, totalLessons: total, completedLessons: completed, averageScore };
  });
}

export async function getRecentAttempts(studentId: string, limit = 10) {
  return prisma.assessmentAttempt.findMany({
    where: { studentId },
    include: { lesson: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}