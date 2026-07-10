import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";
import { getCycleRoadmap } from "@/lib/roadmap";

export async function GET(request: Request, { params }: { params: Promise<{ cycleNumber: string }> }) {
  const { cycleNumber } = await params;

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const student = await prisma.student.findUnique({ where: { authUserId: user.id } });
  if (!student) return NextResponse.json({ error: "Not a student" }, { status: 403 });

  const subjects = await getCycleRoadmap(student.id, Number(cycleNumber));
  return NextResponse.json({ subjects });
}