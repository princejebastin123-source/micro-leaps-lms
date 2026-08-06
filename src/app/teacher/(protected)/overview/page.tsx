import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { getTeacherGroups, getClassOverview, getCycleSubjects } from "@/lib/class-overview";
import OverviewFilters from "@/components/OverviewFilters";

export default async function ClassOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ groupId?: string; cycle?: string; subjectId?: string }>;
}) {
  const { groupId: groupIdParam, cycle: cycleParam, subjectId: subjectIdParam } = await searchParams;

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const teacher = await prisma.teacher.findUnique({ where: { authUserId: user.id } });
  if (!teacher) return null;

  const groups = await getTeacherGroups(teacher.id);
  if (groups.length === 0) {
    return <p className="text-oxford/60">No class assigned to you yet.</p>;
  }

  const selectedGroupId = groupIdParam && groups.some((g) => g.id === groupIdParam) ? groupIdParam : groups[0].id;
  const selectedCycle = cycleParam ? Number(cycleParam) : 1;

  const cycles = await prisma.cycle.findMany({ orderBy: { number: "asc" } });
  const cycleSubjects = await getCycleSubjects(selectedGroupId, selectedCycle);

  const selectedSubjectId =
    subjectIdParam && cycleSubjects.some((s) => s.id === subjectIdParam)
      ? subjectIdParam
      : cycleSubjects[0]?.id ?? "";

  const { lessons, students } = selectedSubjectId
    ? await getClassOverview(selectedGroupId, selectedCycle, selectedSubjectId)
    : { lessons: [], students: [] };

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-4">Class Overview</h1>

      <OverviewFilters
        groups={groups.map((g) => ({ id: g.id, label: g.name }))}
        cycles={cycles.map((c) => c.number)}
        subjects={cycleSubjects.map((s) => ({ id: s.id, label: s.name }))}
        selectedGroupId={selectedGroupId}
        selectedCycle={selectedCycle}
        selectedSubjectId={selectedSubjectId}
      />

      {cycleSubjects.length === 0 ? (
        <p className="text-oxford/60">No lessons in this cycle yet.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-4 overflow-x-auto">
          <table className="text-sm border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 bg-white text-left px-3 py-2 text-oxford/50 text-xs">Student</th>
                {lessons.map((lesson) => {
                  const completedCount = students.filter((s) =>
                    s.cells.find((c) => c.lessonId === lesson.id)?.status === "completed"
                  ).length;
                  return (
                    <th key={lesson.id} className="px-2 py-2 text-oxford/50 text-xs font-normal w-16" title={lesson.title}>
                      <div className="truncate max-w-16">{lesson.title}</div>
                      <div className="text-oxford/30">{completedCount}/{students.length}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-t border-oxford/5">
                  <td className="sticky left-0 bg-white px-3 py-2 whitespace-nowrap">
                    <Link href={`/teacher/overview/${student.id}?cycle=${selectedCycle}`} className="text-primary underline text-xs">
                      {student.studentId} — {student.name}
                    </Link>
                  </td>
                  {student.cells.map((cell) => {
                    const bg =
                      cell.status === "completed" ? "bg-jellyfish/40" :
                      cell.status === "unlocked" && cell.bestScore !== null ? "bg-accent/40" :
                      cell.status === "unlocked" ? "bg-primary/15" :
                      "bg-oxford/5";
                    return (
                      <td key={cell.lessonId} className={`px-2 py-2 text-center text-xs ${bg}`}>
                        {cell.bestScore !== null ? `${Math.round(cell.bestScore)}%` : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex gap-4 mt-4 text-xs text-oxford/60">
        <span><span className="inline-block w-3 h-3 rounded bg-jellyfish/40 mr-1" />Completed</span>
        <span><span className="inline-block w-3 h-3 rounded bg-accent/40 mr-1" />Try again</span>
        <span><span className="inline-block w-3 h-3 rounded bg-primary/15 mr-1" />Open</span>
        <span><span className="inline-block w-3 h-3 rounded bg-oxford/5 mr-1" />Locked</span>
      </div>
    </main>
  );
}