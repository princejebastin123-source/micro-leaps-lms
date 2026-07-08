import { prisma } from "@/lib/prisma";
import { createLessonAction } from "./actions";

export default async function NewLessonPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;

  const [group, groups, cycles, subjects] = await Promise.all([
    prisma.group.findUnique({ where: { id: groupId } }),
    prisma.group.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.cycle.findMany({ orderBy: { number: "asc" } }),
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
  ]);

  const otherGroups = groups.filter((g) => g.id !== groupId);

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-1">Create Lesson</h1>
      <p className="text-oxford/60 mb-6">For {group?.name}</p>

      <form action={createLessonAction} className="bg-white rounded-2xl shadow-md p-6 max-w-xl flex flex-col gap-5">
        <input type="hidden" name="currentGroupId" value={groupId} />

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Cycle</label>
          <select name="cycleId" required className="rounded-xl border-2 border-primary/20 px-4 py-2">
            {cycles.map((c) => (
              <option key={c.id} value={c.id}>Cycle {c.number}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Subject</label>
          <select name="subjectId" required className="rounded-xl border-2 border-primary/20 px-4 py-2">
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
            <option value="__new__">+ Add new subject</option>
          </select>
          <input
            type="text"
            name="newSubjectName"
            placeholder="New subject name (only if adding new)"
            className="rounded-xl border-2 border-primary/20 px-4 py-2"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Lesson Number</label>
          <input type="number" name="orderIndex" required min={1} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Lesson Title</label>
          <input type="text" name="title" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>

        <div className="flex flex-col gap-2">
  <label className="font-heading text-sm text-oxford">Short Description</label>
  <textarea name="description" rows={2} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
</div>

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Video Link</label>
          <input type="url" name="videoUrl" className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">I Do Link</label>
          <input type="url" name="iDoUrl" className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">We Do Link</label>
          <input type="url" name="weDoUrl" className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">You Do Link</label>
          <input type="url" name="youDoUrl" className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>

        <div className="border-t border-oxford/10 pt-4 flex flex-col gap-3">
          <p className="font-heading text-oxford">Also assign this lesson to:</p>
<p className="text-xs text-oxford/50 -mt-2">
  This lesson will be created for every combination of group and cycle checked below, plus the ones selected above.
</p>

          <div>
            <p className="text-sm text-oxford/60 mb-1">Other groups (same cycle)</p>
            <div className="flex flex-wrap gap-3">
              {otherGroups.map((g) => (
                <label key={g.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="additionalGroupIds" value={g.id} />
                  {g.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-oxford/60 mb-1">Other cycles (same group)</p>
            <div className="flex flex-wrap gap-3">
              {cycles.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="additionalCycleIds" value={c.id} />
                  Cycle {c.number}
                </label>
              ))}
            </div>
          </div>
        </div>

        <button type="submit" className="rounded-full bg-primary text-white font-heading text-lg py-3 hover:bg-accent transition-colors">
          Create Lesson
        </button>
      </form>
    </main>
  );
}