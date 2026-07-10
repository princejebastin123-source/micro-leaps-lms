"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase";



function StaffIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="16" r="8" className="fill-oxford" />
      <path d="M8 42c0-9 7-15 16-15s16 6 16 15" className="fill-oxford" />
    </svg>
  );
}

function StudentIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="14" r="7" className="fill-primary" />
      <path d="M10 42c0-8 6-13 14-13s14 5 14 13" className="fill-primary" />
      <rect x="16" y="10" width="16" height="4" rx="2" className="fill-accent" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffError, setStaffError] = useState("");
  const [staffLoading, setStaffLoading] = useState(false);
  const [showStaffPassword, setShowStaffPassword] = useState(false);

  const [studentId, setStudentId] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [studentError, setStudentError] = useState("");
  const [studentLoading, setStudentLoading] = useState(false);
  const [showStudentPassword, setShowStudentPassword] = useState(false);

  
  async function handleStaffLogin(e: React.FormEvent) {
    e.preventDefault();
    setStaffError("");
    setStaffLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: staffEmail, password: staffPassword });
    setStaffLoading(false);
    if (error) {
      setStaffError("Incorrect email or password.");
      return;
    }
    router.push("/admin");
  }

  async function handleStudentLogin(e: React.FormEvent) {
    e.preventDefault();
    setStudentError("");
    setStudentLoading(true);
    const supabase = createClient();
    const email = `${studentId.toLowerCase()}@students.microleaps.internal`;
    const { error } = await supabase.auth.signInWithPassword({ email, password: studentPassword });
    setStudentLoading(false);
    if (error) {
      setStudentError("Incorrect Student ID or password.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col md:flex-row">
      {(staffLoading || studentLoading) && (
  <div className="fixed inset-0 bg-white/70 z-50 flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
  </div>
)}
      <Image
        src="/Logo_-_Mid_blue__1_.png"
        alt="Micro Leaps"
        width={120}
        height={60}
        className="absolute top-4 right-4 z-10"
      />

      <section className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-16">
        <StaffIcon />
        <h1 className="font-heading text-2xl text-oxford mt-4 mb-8">Staff Log In</h1>

        <form onSubmit={handleStaffLogin} className="w-full max-w-xs flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            required
            className="rounded-full border-2 border-oxford/20 px-5 py-3 text-oxford focus:outline-none focus:border-oxford transition-colors"
          />
          <div className="relative">
  <input
    type={showStaffPassword ? "text" : "password"}
    placeholder="Password"
    value={staffPassword}
    onChange={(e) => setStaffPassword(e.target.value)}
    required
    className="rounded-full border-2 border-oxford/20 px-5 py-3 pr-16 w-full text-oxford focus:outline-none focus:border-oxford transition-colors"
  />
  <button
    type="button"
    onClick={() => setShowStaffPassword(!showStaffPassword)}
    className="absolute right-5 top-1/2 -translate-y-1/2 text-xs text-primary font-heading"
  >
    {showStaffPassword ? "Hide" : "Show"}
  </button>
</div>
          {staffError && <p className="text-accent text-sm text-center font-medium">{staffError}</p>}
          <button
            type="submit"
            disabled={staffLoading}
            className="rounded-full bg-oxford text-white font-heading text-lg py-3 hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {staffLoading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </section>

      <div className="hidden md:block w-px bg-oxford/10" />

      <section className="flex-1 flex flex-col items-center justify-center bg-background px-6 py-16 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-jellyfish/25 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-butterscotch/25 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center">
          <StudentIcon />
          <h1 className="font-heading text-2xl text-primary mt-4 mb-8">Student Log In</h1>

          <form onSubmit={handleStudentLogin} className="w-full max-w-xs bg-white rounded-3xl shadow-xl p-8 flex flex-col gap-5">
            <input
              type="text"
              placeholder="Student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
              className="rounded-full border-2 border-primary/20 px-5 py-3 text-oxford focus:outline-none focus:border-primary transition-colors"
            />
            <div className="relative">
  <input
    type={showStudentPassword ? "text" : "password"}
    placeholder="Password"
    value={studentPassword}
    onChange={(e) => setStudentPassword(e.target.value)}
    required
    className="rounded-full border-2 border-primary/20 px-5 py-3 pr-16 w-full text-oxford focus:outline-none focus:border-primary transition-colors"
  />
  <button
    type="button"
    onClick={() => setShowStudentPassword(!showStudentPassword)}
    className="absolute right-5 top-1/2 -translate-y-1/2 text-xs text-primary font-heading"
  >
    {showStudentPassword ? "Hide" : "Show"}
  </button>
</div>
            {studentError && <p className="text-accent text-sm text-center font-medium">{studentError}</p>}
            <button
              type="submit"
              disabled={studentLoading}
              className="rounded-full bg-primary text-white font-heading text-lg py-3 hover:bg-accent transition-colors disabled:opacity-60"
            >
              {studentLoading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}