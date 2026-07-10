import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import RoadmapCycle from "@/components/RoadmapCycle";

export default async function RoadmapPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const student = await prisma.student.findUnique({ where: { authUserId: user.id } });
  if (!student) return null;

  const cycles = await prisma.cycle.findMany({ orderBy: { number: "asc" } });

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <h1 className="font-heading text-3xl text-primary text-center mb-10">
        Your Year at Micro Leaps
      </h1>

      <div className="max-w-2xl mx-auto flex flex-col gap-4">
        {cycles.map((cycle) => (
          <RoadmapCycle key={cycle.id} cycleNumber={cycle.number} />
        ))}
      </div>
    </main>
  );
}