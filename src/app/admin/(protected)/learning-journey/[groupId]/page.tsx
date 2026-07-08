import Link from "next/link";
import { prisma } from "@/lib/prisma";
import LessonActionsMenu from "@/components/LessonActionsMenu";

export default async function GroupLearningJourneyPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const group = await prisma.group.findUnique({ where: { id: groupId } });

  const groupCurricula = await prisma.groupCurriculum.findMany({
    where: { groupId },
    include: { cycle: true, subject: true, lessons: { orderBy: { orderIndex: "asc" } } },
    orderBy: { cycle: { number: "asc" } },
  });

  const cycleMap = new Map<number, Map<string, { subjectName: string; lessons: typeof groupCurricula[0]["lessons"] }>>();
  for (const gc of groupCurricula) {
    const subjectMap = cycleMap.get(gc.cycle.number) ?? new Map();
    const existing = subjectMap.get(gc.subject.id);
    if (existing) {
      existing.lessons.push(...gc.lessons);
    } else {
      subjectMap.set(gc.subject.id, { subjectName: gc.subject.name, lessons: [...gc.lessons] });
    }
    cycleMap.set(gc.cycle.number, subjectMap);
  }

  return (
    <main>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-heading text-2xl text-primary">{group?.name} — Learning Journey</h1>
        <Link
          href={`/admin/learning-journey/${groupId}/new`}
          className="rounded-full bg-primary text-white font-heading px-6 py-2 hover:bg-accent transition-colors"
        >
          Create Lesson
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {[...cycleMap.entries()].map(([cycleNumber, subjectMap]) => (
          <details key={cycleNumber} className="bg-white rounded-2xl shadow-md group">
            <summary className="cursor-pointer list-none marker:hidden font-heading text-lg text-oxford p-4 flex justify-between items-center">
              Cycle {cycleNumber}
              <span className="transition-transform group-open:rotate-90 text-primary">›</span>
            </summary>
            <div className="px-4 pb-4 flex flex-col gap-3">
              {[...subjectMap.values()].map((s) => (
                <details key={s.subjectName} className="bg-ivory rounded-xl group/subject">
                  <summary className="cursor-pointer list-none marker:hidden font-heading text-primary p-3 flex items-center gap-2">
                    {s.subjectName}
                    <span className="text-oxford/40 text-xs font-sans font-normal">({s.lessons.length})</span>
                    <span className="transition-transform group-open/subject:rotate-90 ml-auto">›</span>
                  </summary>
                  <ul className="px-3 pb-3 flex flex-col gap-2">
                    {[...s.lessons].sort((a, b) => a.orderIndex - b.orderIndex).map((lesson) => (
                      <li key={lesson.id} className="bg-white rounded-xl px-4 py-3 flex justify-between items-start gap-2">
                        <div>
                          <p className="text-oxford text-sm font-semibold mb-1">
                            {lesson.orderIndex}. {lesson.title}
                          </p>
                          <div className="flex flex-wrap gap-3 text-xs">
                            {lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" className="underline text-primary">Video</a>}
                            {lesson.iDoUrl && <a href={lesson.iDoUrl} target="_blank" className="underline text-primary">I Do</a>}
                            {lesson.weDoUrl && <a href={lesson.weDoUrl} target="_blank" className="underline text-primary">We Do</a>}
                            {lesson.youDoUrl && <a href={lesson.youDoUrl} target="_blank" className="underline text-primary">You Do</a>}
                          </div>
                        </div>
                        <LessonActionsMenu lessonId={lesson.id} groupId={groupId} />
                      </li>
                    ))}
                    {s.lessons.length === 0 && <p className="text-oxford/40 text-xs">No lessons yet</p>}
                  </ul>
                </details>
              ))}
            </div>
          </details>
        ))}
        {groupCurricula.length === 0 && <p className="text-oxford/50 text-sm">No lessons created yet for this group.</p>}
      </div>
    </main>
  );
}