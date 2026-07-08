import { redirect } from "next/navigation";
import Image from "next/image";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import SidebarNav from "@/components/SidebarNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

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