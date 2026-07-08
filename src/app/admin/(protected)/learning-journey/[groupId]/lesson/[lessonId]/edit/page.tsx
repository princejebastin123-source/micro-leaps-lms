import { prisma } from "@/lib/prisma";
import { updateLessonAction } from "./actions";

export default async function EditLessonPage({ params }: { params: Promise<{ groupId: string; lessonId: string }> }) {
  const { groupId, lessonId } = await params;
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return <p>Lesson not found.</p>;

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-6">Edit Lesson</h1>
      <form action={updateLessonAction} className="bg-white rounded-2xl shadow-md p-6 max-w-xl flex flex-col gap-5">
        <input type="hidden" name="lessonId" value={lesson.id} />
        <input type="hidden" name="groupId" value={groupId} />

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Lesson Number</label>
          <input type="number" name="orderIndex" defaultValue={lesson.orderIndex} required min={1} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Lesson Title</label>
          <input type="text" name="title" defaultValue={lesson.title} required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
<div className="flex flex-col gap-2">
  <label className="font-heading text-sm text-oxford">Short Description</label>
  <textarea name="description" rows={2} defaultValue={lesson.description ?? ""} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
</div>

        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">Video Link</label>
          <input type="url" name="videoUrl" defaultValue={lesson.videoUrl ?? ""} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">I Do Link</label>
          <input type="url" name="iDoUrl" defaultValue={lesson.iDoUrl ?? ""} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">We Do Link</label>
          <input type="url" name="weDoUrl" defaultValue={lesson.weDoUrl ?? ""} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-heading text-sm text-oxford">You Do Link</label>
          <input type="url" name="youDoUrl" defaultValue={lesson.youDoUrl ?? ""} className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        </div>

        <button type="submit" className="rounded-full bg-primary text-white font-heading text-lg py-3 hover:bg-accent transition-colors">
          Save Changes
        </button>
      </form>
    </main>
  );
}