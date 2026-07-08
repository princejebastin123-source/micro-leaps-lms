import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const student = await prisma.student.findUnique({
    where: { authUserId: user.id },
    include: { group: true },
  });

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <h1 className="font-heading text-4xl md:text-5xl text-primary mb-3">
        Hey {student?.name ?? "Student"}!
      </h1>
      <p className="text-oxford mb-1">
        You&apos;re in the <span className="font-semibold">{student?.group.name}</span> group.
      </p>
      <p className="text-oxford/70 mb-8">Your learning journey will be showcased here.</p>

      <Link
        href="/roadmap"
        className="rounded-full bg-primary text-white font-heading text-lg px-8 py-3 hover:bg-accent transition-colors"
      >
        View My Roadmap
      </Link>
    </main>
  );
}