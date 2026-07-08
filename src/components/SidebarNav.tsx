"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function SidebarNav() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="fixed top-4 left-4 z-30 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-primary text-xl"
      >
        ☰
      </button>

      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 bg-oxford/30 z-30" />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-56 bg-white shadow-xl z-40 transform transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } flex flex-col p-6`}
      >
        <button onClick={() => setOpen(false)} aria-label="Close menu" className="self-end text-oxford/50 mb-8">
          ✕
        </button>

        <Link
          href="/dashboard"
          onClick={() => setOpen(false)}
          className="rounded-xl px-4 py-3 text-oxford font-heading hover:bg-primary/10 transition-colors"
        >
          Home
        </Link>

        <Link
          href="/roadmap"
          onClick={() => setOpen(false)}
          className="rounded-xl px-4 py-3 text-oxford font-heading hover:bg-primary/10 transition-colors mb-4"
        >
          Learning Journey
        </Link>

        <button
          onClick={handleLogout}
          className="mt-auto rounded-full bg-accent text-white font-heading py-3 hover:opacity-90 transition-opacity"
        >
          Log out
        </button>
      </aside>
    </>
  );
}