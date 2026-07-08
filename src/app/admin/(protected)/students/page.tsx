import { prisma } from "@/lib/prisma";
import { createStudentAction } from "./actions";
import BulkStudentUpload from "@/components/BulkStudentUpload";

export default async function StudentsPage() {
  const [students, groups] = await Promise.all([
    prisma.student.findMany({ include: { group: true }, orderBy: { studentId: "asc" } }),
    prisma.group.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-6">Students</h1>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <form action={createStudentAction} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
          <h2 className="font-heading text-oxford">Add one student</h2>
          <input name="studentId" placeholder="Student ID (e.g. ML161)" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
          <input name="name" placeholder="Full name" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
          <select name="groupId" required className="rounded-xl border-2 border-primary/20 px-4 py-2">
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <input name="password" type="text" placeholder="Temporary password" required className="rounded-xl border-2 border-primary/20 px-4 py-2" />
          <button type="submit" className="rounded-full bg-primary text-white font-heading py-3 hover:bg-accent transition-colors">
            Add Student
          </button>
        </form>

        <BulkStudentUpload />
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="font-heading text-oxford mb-4">All students ({students.length})</h2>
        <ul className="flex flex-col gap-2">
          {students.map((s) => (
            <li key={s.id} className="flex justify-between text-sm border-b border-oxford/5 py-2">
              <span className="text-oxford">{s.studentId} — {s.name}</span>
              <span className="text-oxford/50">{s.group.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}