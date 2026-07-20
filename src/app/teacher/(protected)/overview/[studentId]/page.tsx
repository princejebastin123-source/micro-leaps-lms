import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { getTeacherGroups, getStudentMasterySummary, getRecentAttempts } from "@/lib/class-overview";

export default async function StudentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ studentId: string }>;
  searchParams: Promise<{ cycle?: string }>;
}) {
  const { studentId } = await params;
  const { cycle: cycleParam } = await searchParams;
  const selectedCycle = cycleParam ? Number(cycleParam) : 1;

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const teacher = await prisma.teacher.findUnique({ where: { authUserId: user.id } });
  if (!teacher) return null;

  const teacherGroups = await getTeacherGroups(teacher.id);
  const groupIds = teacherGroups.map((g) => g.id);

  const student = await prisma.student.findUnique({ where: { id: studentId }, include: { group: true } });
  if (!student || !groupIds.includes(student.groupId)) {
    redirect("/teacher/overview");
  }

  const mastery = await getStudentMasterySummary(student.id, selectedCycle);
  const attempts = await getRecentAttempts(student.id);

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-1">{student.name}</h1>
      <p className="text-oxford/60 mb-6">{student.studentId} — {student.group.name}, Cycle {selectedCycle}</p>

      <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
        <h2 className="font-heading text-oxford mb-4">Mastery by subject</h2>
        <div className="flex flex-col gap-4">
          {mastery.map((subj) => {
            const pct = subj.totalLessons > 0 ? Math.round((subj.completedLessons / subj.totalLessons) * 100) : 0;
            return (
              <div key={subj.subjectName}>
                <div className="flex justify-between text-sm text-oxford mb-1">
                  <span>{subj.subjectName}</span>
                  <span>{subj.completedLessons}/{subj.totalLessons} · avg {subj.averageScore ?? "—"}%</span>
                </div>
                <div className="w-full h-2.5 bg-oxford/10 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {mastery.length === 0 && <p className="text-oxford/50 text-sm">No content in this cycle yet.</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="font-heading text-oxford mb-4">Recent attempts</h2>
        <ul className="flex flex-col gap-2">
          {attempts.map((a) => (
            <li key={a.id} className="flex justify-between text-sm border-b border-oxford/5 py-2">
              <span className="text-oxford">{a.lesson.title}</span>
              <span className={a.passed ? "text-jellyfish" : "text-accent"}>
                {Math.round((a.score / a.maxScore) * 100)}%
              </span>
              <span className="text-oxford/40 text-xs">{new Date(a.createdAt).toLocaleDateString()}</span>
            </li>
          ))}
          {attempts.length === 0 && <p className="text-oxford/50 text-sm">No attempts yet.</p>}
        </ul>
      </div>
    </main>
  );
}