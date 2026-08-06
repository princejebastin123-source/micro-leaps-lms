import { prisma } from "@/lib/prisma";
import { getClassOverview, getCycleSubjects } from "@/lib/class-overview";
import { getAuthenticatedTeacher } from "@/lib/auth-helpers";
import ClassOverviewClient from "@/components/ClassOverviewClient";

export default async function ClassOverviewPage() {
  const teacher = await getAuthenticatedTeacher();
  if (!teacher) return null;

  const groups = teacher.groups.map((tg) => tg.group);
  if (groups.length === 0) {
    return <p className="text-oxford/60">No class assigned to you yet.</p>;
  }

  const selectedGroupId = groups[0].id;
  const selectedCycle = 1;

  const [cycles, cycleSubjects] = await Promise.all([
    prisma.cycle.findMany({ orderBy: { number: "asc" } }),
    getCycleSubjects(selectedGroupId, selectedCycle),
  ]);

  const selectedSubjectId = cycleSubjects[0]?.id ?? "";
  const { lessons, students } = selectedSubjectId
    ? await getClassOverview(selectedGroupId, selectedCycle, selectedSubjectId)
    : { lessons: [], students: [] };

  return (
    <ClassOverviewClient
      groups={groups.map((g) => ({ id: g.id, label: g.name }))}
      cycles={cycles.map((c) => c.number)}
      initialGroupId={selectedGroupId}
      initialCycle={selectedCycle}
      initialSubjects={cycleSubjects.map((s) => ({ id: s.id, label: s.name }))}
      initialSelectedSubjectId={selectedSubjectId}
      initialLessons={lessons}
      initialStudents={students}
    />
  );
}