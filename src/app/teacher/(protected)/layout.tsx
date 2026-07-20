import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import TeacherSidebar from "@/components/TeacherSidebar";

export default async function TeacherProtectedLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const teacher = await prisma.teacher.findUnique({ where: { authUserId: user.id } });
  if (!teacher) redirect("/login");

  return (
    <div className="min-h-screen bg-background">
      <TeacherSidebar />
      <div className="ml-56 p-8">{children}</div>
    </div>
  );
}