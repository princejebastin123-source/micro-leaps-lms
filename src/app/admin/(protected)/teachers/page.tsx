import { prisma } from "@/lib/prisma";
import { createTeacherAction, deleteTeacherAction } from "./actions";

export default async function TeachersPage() {
  const [teachers, groups] = await Promise.all([
    prisma.teacher.findMany({ include: { groups: { include: { group: true } } }, orderBy: { name: "asc" } }),
    prisma.group.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-6">Teachers</h1>

      <form action={createTeacherAction} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4 max-w-lg mb-8">
        <h2 className="font-heading text-oxford">Add a teacher</h2>
        <input name="name" placeholder="Full name" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        <input name="email" type="email" placeholder="Email" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
        <input name="password" type="text" placeholder="Temporary password" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />

        <div>
          <p className="text-sm text-oxford/60 mb-1">Assign to class(es)</p>
          <div className="flex flex-wrap gap-3">
            {groups.map((g) => (
              <label key={g.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="groupIds" value={g.id} />
                {g.name}
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isAdmin" />
          Grant full admin access (create/edit/delete content)
        </label>

        <button type="submit" className="rounded-full bg-primary text-white font-heading py-3 hover:bg-accent transition-colors">
          Add Teacher
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="font-heading text-oxford mb-4">All staff ({teachers.length})</h2>
        <ul className="flex flex-col gap-2">
          {teachers.map((t) => (
            <li key={t.id} className="flex justify-between items-center text-sm border-b border-oxford/5 py-2">
              <div>
                <span className="text-oxford">{t.name} — {t.email}</span>
                <span className="text-oxford/50 ml-2">
                  {t.isAdmin ? "Admin" : t.groups.map((g) => g.group.name).join(", ") || "No class assigned"}
                </span>
              </div>
              <form action={deleteTeacherAction}>
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="authUserId" value={t.authUserId} />
                <button type="submit" className="text-accent text-xs underline">Delete</button>
              </form>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}