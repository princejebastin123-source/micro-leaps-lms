import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedStudent } from "@/lib/auth-helpers";

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;

  const student = await getAuthenticatedStudent();
  if (!student) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return NextResponse.json({ error: "Lesson not found" }, { status: 404 });

  if (lesson.youDoUrl) {
    return NextResponse.json({ error: "This lesson requires an exit slip" }, { status: 400 });
  }

  const existing = await prisma.studentLessonProgress.findUnique({
    where: { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } },
  });
  if (existing?.status === "completed") {
    return NextResponse.json({ alreadyCompleted: true });
  }

  await prisma.studentLessonProgress.upsert({
    where: { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } },
    update: { status: "completed" },
    create: { studentId: student.id, lessonId: lesson.id, status: "completed" },
  });

  return NextResponse.json({ completed: true });
}