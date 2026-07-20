import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export default async function RootPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [student, teacher] = await Promise.all([
    prisma.student.findUnique({ where: { authUserId: user.id } }),
    prisma.teacher.findUnique({ where: { authUserId: user.id } }),
  ]);

  if (teacher) redirect(teacher.isAdmin ? "/admin" : "/teacher");
  if (student) redirect("/dashboard");

  redirect("/login");
}