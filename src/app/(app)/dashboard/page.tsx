import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { getCycleStats } from "@/lib/cycle-stats";
import CycleStatsView from "@/components/CycleStatsView";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const student = await prisma.student.findUnique({
    where: { authUserId: user.id },
    include: { group: true },
  });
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