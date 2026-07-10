import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const { studentId: studentIdRaw, groupName, cycleNumber, subjectName, orderIndex, score, maxScore, secret } = body;

  if (secret !== process.env.SHEET_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const student = await prisma.student.findUnique({ where: { studentId: studentIdRaw } });
  const group = await prisma.group.findUnique({ where: { name: groupName } });
  const cycle = await prisma.cycle.findUnique({ where: { number: Number(cycleNumber) } });
  const subject = await prisma.subject.findUnique({ where: { name: subjectName } });

  if (!student || !group || !cycle || !subject) {
    return NextResponse.json({ skipped: true, error: "Unknown student/group/cycle/subject" });
  }

  const groupCurriculum = await prisma.groupCurriculum.findUnique({
    where: { groupId_cycleId_subjectId: { groupId: group.id, cycleId: cycle.id, subjectId: subject.id } },
  });
  if (!groupCurriculum) {
    return NextResponse.json({ skipped: true, error: "No matching curriculum" });
  }

  const lesson = await prisma.lesson.findUnique({
    where: { groupCurriculumId_orderIndex: { groupCurriculumId: groupCurriculum.id, orderIndex: Number(orderIndex) } },
  });
  if (!lesson) {
    return NextResponse.json({ skipped: true, error: "No matching lesson" });
  }

  const percent = (Number(score) / Number(maxScore)) * 100;
  const passed = percent >= lesson.masteryGoalPct;

  await prisma.assessmentAttempt.create({
    data: { studentId: student.id, lessonId: lesson.id, score: Number(score), maxScore: Number(maxScore), passed },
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

  return NextResponse.json({ skipped: false, passed, percent });
}