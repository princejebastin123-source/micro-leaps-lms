import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const teacher = await prisma.teacher.findUnique({ where: { authUserId: user.id } });
if (!teacher) redirect("/login");
if (!teacher.isAdmin) redirect("/teacher");

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />
      <div className="ml-56 p-8">{children}</div>
    </div>
  );
}