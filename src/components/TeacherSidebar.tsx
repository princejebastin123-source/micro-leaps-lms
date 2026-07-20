"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function TeacherSidebar() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="w-56 min-h-screen bg-white shadow-md flex flex-col p-6 fixed top-0 left-0">
      <h2 className="font-heading text-primary text-lg mb-8">Micro Leaps Staff</h2>
      <nav className="flex flex-col gap-2 flex-1">
        <Link href="/teacher/class" className="rounded-xl px-4 py-2 text-oxford hover:bg-primary/10 transition-colors">
          Class Details
        </Link>
        <Link href="/teacher/overview" className="rounded-xl px-4 py-2 text-oxford hover:bg-primary/10 transition-colors">
  Class Overview
</Link>
      </nav>
      <button onClick={handleLogout} className="rounded-full bg-accent text-white font-heading py-3 hover:opacity-90 transition-opacity">
        Log out
      </button>
    </aside>
  );
}