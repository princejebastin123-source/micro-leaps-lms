import { redirect } from "next/navigation";
import Image from "next/image";
import { getAuthenticatedStudent } from "@/lib/auth-helpers";
import SidebarNav from "@/components/SidebarNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const student = await getAuthenticatedStudent();
  if (!student) redirect("/login");

  return (
    <div className="min-h-screen bg-background relative">
      <SidebarNav />
      <Image
        src="/Logo_-_Mid_blue__1_.png"
        alt="Micro Leaps"
        width={120}
        height={60}
        className="fixed top-4 right-4 z-20"
      />
      {children}
    </div>
  );
}