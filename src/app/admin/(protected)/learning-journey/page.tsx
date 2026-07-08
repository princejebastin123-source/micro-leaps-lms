import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function LearningJourneyPage() {
  const groups = await prisma.group.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-6">Learning Journey</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {groups.map((group) => (
          <Link
            key={group.id}
            href={`/admin/learning-journey/${group.id}`}
            className="bg-white rounded-2xl shadow-md p-6 text-center hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            <p className="font-heading text-lg text-oxford">{group.name}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}