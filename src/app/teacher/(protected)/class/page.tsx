import { prisma } from "@/lib/prisma";
import { getAuthenticatedTeacher } from "@/lib/auth-helpers";

export default async function ClassDetailsPage() {
  const teacher = await getAuthenticatedTeacher();
  if (!teacher) return null;

  const groupIds = teacher.groups.map((tg) => tg.groupId);
  const students = await prisma.student.findMany({
    where: { groupId: { in: groupIds } },
    include: { group: true },
    orderBy: { studentId: "asc" },
  });

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-6">Class Details</h1>

      {students.length === 0 ? (
        <p className="text-oxford/60">No students assigned to your class(es) yet.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-oxford/50 text-xs">
                <th className="pb-2">Student ID</th>
                <th className="pb-2">Name</th>
                <th className="pb-2">Class</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-oxford/5">
                  <td className="py-2 text-oxford">{s.studentId}</td>
                  <td className="py-2 text-oxford">{s.name}</td>
                  <td className="py-2 text-oxford/60">{s.group.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}