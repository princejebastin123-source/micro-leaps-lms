"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const email = `${studentId.toLowerCase()}@students.microleaps.internal`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setError("Incorrect Student ID or password.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4 relative overflow-hidden">
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-jellyfish/25 blur-3xl" />
      <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-butterscotch/25 blur-3xl" />

      <Image
        src="/Logo_-_Mid_blue__1_.png"
        alt="Micro Leaps"
        width={180}
        height={90}
        className="mb-4 relative z-10"
        priority
      />

      <div className="flex gap-2 mb-6 relative z-10">
        <span className="w-2.5 h-2.5 rounded-full bg-primary" />
        <span className="w-2.5 h-2.5 rounded-full bg-accent" />
        <span className="w-2.5 h-2.5 rounded-full bg-jellyfish" />
      </div>

      <h1 className="font-heading text-3xl text-primary mb-8 relative z-10">
        Student Log In
      </h1>

      <form
        onSubmit={handleLogin}
        className="relative z-10 w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="studentId" className="font-heading text-sm text-oxford">
            Student ID
          </label>
          <input
            id="studentId"
            type="text"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="ML160"
            required
            className="rounded-full border-2 border-primary/20 px-5 py-3 text-oxford focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="font-heading text-sm text-oxford">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="rounded-full border-2 border-primary/20 px-5 py-3 text-oxford focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        {error && (
          <p className="text-accent text-sm text-center font-medium">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-full bg-primary text-white font-heading text-lg py-3 hover:bg-accent transition-colors disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </main>
  );
}