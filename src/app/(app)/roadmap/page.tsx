import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { getStudentRoadmap } from "@/lib/roadmap";

export default async function RoadmapPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const student = await prisma.student.findUnique({ where: { authUserId: user.id } });
  if (!student) return null;

  const roadmap = await getStudentRoadmap(student.id);

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <h1 className="font-heading text-3xl text-primary text-center mb-10">
        Your Year at Micro Leaps
      </h1>

      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        {roadmap.map((cycle) => (
          <details key={cycle.cycleNumber} className="bg-white rounded-2xl shadow-md group">
            <summary className="cursor-pointer list-none marker:hidden font-heading text-xl text-oxford p-4 flex justify-between items-center">
              Cycle {cycle.cycleNumber}
              <span className="transition-transform group-open:rotate-90 text-primary">›</span>
            </summary>

            <div className="px-4 pb-4 flex flex-col gap-3">
              {cycle.subjects.length === 0 ? (
                <p className="text-oxford/50 text-sm">No content yet</p>
              ) : (
                cycle.subjects.map((subject) => (
                  <details key={subject.subjectName} className="bg-ivory rounded-xl group/subject">
                    <summary className="cursor-pointer list-none marker:hidden font-heading text-primary p-3 flex justify-between items-center">
                      {subject.subjectName}
                      <span className="transition-transform group-open/subject:rotate-90">›</span>
                    </summary>

                    <div className="px-3 pb-3 flex flex-col gap-4">
  {subject.lessons.map((lesson) => {
    const displayStatus =
      lesson.status === "locked"
        ? "Locked"
        : lesson.status === "completed"
        ? "Completed"
        : lesson.bestScore !== null
        ? "Try again"
        : "Open";

    return (
      <div key={lesson.id} className="bg-white rounded-2xl p-4">
        <p className="font-heading text-oxford mb-1">{lesson.title}</p>
        {lesson.status !== "locked" && lesson.description && (
          <p className="text-oxford/60 text-sm mb-3">{lesson.description}</p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-oxford/10 rounded-xl overflow-hidden table-fixed">
  <thead>
    <tr className="text-left text-oxford/50 text-xs bg-ivory">
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Video</th>
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">I Do</th>
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">We Do</th>
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Exit Slip</th>
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Status</th>
      <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Score</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td className="px-3 py-3 border-r border-oxford/5">
        {lesson.status !== "locked" && lesson.videoUrl ? (
          <a href={lesson.videoUrl} target="_blank" className="underline text-primary">Click here</a>
        ) : "—"}
      </td>
      <td className="px-3 py-3 border-r border-oxford/5">
        {lesson.status !== "locked" && lesson.iDoUrl ? (
          <a href={lesson.iDoUrl} target="_blank" className="underline text-primary">Click here</a>
        ) : "—"}
      </td>
      <td className="px-3 py-3 border-r border-oxford/5">
        {lesson.status !== "locked" && lesson.weDoUrl ? (
          <a href={lesson.weDoUrl} target="_blank" className="underline text-primary">Click here</a>
        ) : "—"}
      </td>
      <td className="px-3 py-3 border-r border-oxford/5">
        {lesson.status !== "locked" && lesson.youDoUrl ? (
          <a href={lesson.youDoUrl} target="_blank" className="underline text-primary">Click here</a>
        ) : "—"}
      </td>
      <td className="px-3 py-3 border-r border-oxford/5 font-semibold">
        <span className={
          displayStatus === "Completed" ? "text-jellyfish" :
          displayStatus === "Try again" ? "text-accent" :
          displayStatus === "Locked" ? "text-oxford/40" : "text-primary"
        }>
          {displayStatus}
        </span>
      </td>
      <td className="px-3 py-3">
        {lesson.status !== "locked" && lesson.bestScore !== null ? `${Math.round(lesson.bestScore)}%` : "—"}
      </td>
    </tr>
  </tbody>
</table>
        </div>
      </div>
    );
  })}
</div>
                  </details>
                ))
              )}
            </div>
          </details>
        ))}
      </div>
    </main>
  );
}