import { redirect } from "next/navigation";
import { getAuthenticatedTeacher } from "@/lib/auth-helpers";
import TeacherSidebar from "@/components/TeacherSidebar";

export default async function TeacherProtectedLayout({ children }: { children: React.ReactNode }) {
  const teacher = await getAuthenticatedTeacher();
  if (!teacher) redirect("/login");

  return (
    <div className="min-h-screen bg-background">
      <TeacherSidebar />
      <div className="ml-56 p-8">{children}</div>
    </div>
  );
}