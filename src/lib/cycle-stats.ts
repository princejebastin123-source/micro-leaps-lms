import { getStudentRoadmap } from "@/lib/roadmap";

export interface CycleStats {
  cycleNumber: number;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  averageScore: number | null;
}

export async function getCycleStats(studentId: string): Promise<CycleStats[]> {
  const roadmap = await getStudentRoadmap(studentId);

  return roadmap.map((cycle) => {
    const allLessons = cycle.subjects.flatMap((s) => s.lessons);
    const totalLessons = allLessons.length;
    const completed = allLessons.filter((l) => l.status === "completed");
    const scores = completed
      .map((l) => (l.status === "completed" ? l.bestScore : null))
      .filter((s): s is number => s !== null);

    return {
      cycleNumber: cycle.cycleNumber,
      totalLessons,
      completedLessons: completed.length,
      completionPercent: totalLessons > 0 ? Math.round((completed.length / totalLessons) * 100) : 0,
      averageScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    };
  });
}