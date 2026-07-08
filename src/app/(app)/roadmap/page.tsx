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

                    <ul className="px-3 pb-3 flex flex-col gap-2">
                      {subject.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className={`rounded-2xl px-4 py-3 text-sm ${
                            lesson.status === "completed"
                              ? "bg-jellyfish/20 text-oxford"
                              : lesson.status === "unlocked"
                              ? "bg-accent/20 text-oxford font-semibold"
                              : "bg-oxford/5 text-oxford/40"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {lesson.status === "completed" && "✓"}
                            {lesson.status === "locked" && "🔒"}
                            {lesson.title}
                          </div>

                          {lesson.status !== "locked" && (
                            <div className="flex flex-wrap gap-3 mt-2 text-xs">
                              {lesson.videoUrl && (
                                <a href={lesson.videoUrl} target="_blank" className="underline text-primary">
                                  Video
                                </a>
                              )}
                              {lesson.iDoUrl && (
                                <a href={lesson.iDoUrl} target="_blank" className="underline text-primary">
                                  I Do
                                </a>
                              )}
                              {lesson.weDoUrl && (
                                <a href={lesson.weDoUrl} target="_blank" className="underline text-primary">
                                  We Do
                                </a>
                              )}
                              {lesson.youDoUrl && (
                                <a href={lesson.youDoUrl} target="_blank" className="underline text-primary">
                                  You Do
                                </a>
                              )}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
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