import { getCycleStats } from "@/lib/cycle-stats";
import { getAuthenticatedStudent } from "@/lib/auth-helpers";
import CycleStatsView from "@/components/CycleStatsView";

export default async function DashboardPage() {
  const student = await getAuthenticatedStudent();
  if (!student) return null;

  const stats = await getCycleStats(student.id);

  return (
    <main className="min-h-screen px-6 pt-20 pb-10 flex flex-col items-start">
      <h1 className="font-heading text-3xl text-primary mb-1">Hey {student.name}!</h1>
      <p className="text-oxford/60 mb-1">
        You&apos;re in the <span className="font-semibold">{student.group.name}</span> group.
      </p>
      <p className="text-oxford/60 mb-8">Here's how your learning journey is going.</p>

      <CycleStatsView stats={stats} />
    </main>
  );
}