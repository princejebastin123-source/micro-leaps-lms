import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const { lessonId, studentId, score, maxScore, secret } = body;

  if (secret !== process.env.ASSESSMENT_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  const student = await prisma.student.findUnique({ where: { studentId } });

  if (!lesson || !student) {
    return NextResponse.json({ error: "Unknown lesson or student" }, { status: 404 });
  }

  const percent = (Number(score) / Number(maxScore)) * 100;
  const passed = percent >= lesson.masteryGoalPct;

  await prisma.assessmentAttempt.create({
    data: { studentId: student.id, lessonId: lesson.id, score, maxScore, passed },
  });

  const existing = await prisma.studentLessonProgress.findUnique({
    where: { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } },
  });

  const bestScore = existing?.bestScore ? Math.max(existing.bestScore, percent) : percent;
  const status = passed || existing?.status === "completed" ? "completed" : "unlocked";

  await prisma.studentLessonProgress.upsert({
    where: { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } },
    update: { status, bestScore },
    create: { studentId: student.id, lessonId: lesson.id, status, bestScore },
  });

  return NextResponse.json({ passed, percent });
}