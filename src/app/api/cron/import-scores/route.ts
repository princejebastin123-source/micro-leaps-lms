import { NextResponse } from "next/server";
import { google } from "googleapis";
import { prisma } from "@/lib/prisma";

const SPREADSHEET_ID = "1pRT01I5sNrx9g9_hPBtxZ6XxDgF5LTdUEg8dIK10J-I";
const SHEET_NAME = "MasterTracker";
const SHEET_RANGE = `${SHEET_NAME}!A2:H`;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON!),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({ spreadsheetId: SPREADSHEET_ID, range: SHEET_RANGE });
  const rows = response.data.values ?? [];

  let processedCount = 0;
  const skipped: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 2;
    const [studentIdRaw, groupName, cycleNumberStr, subjectName, orderIndexStr, scoreStr, maxScoreStr, processed] = row;

    if (processed === "Yes") continue;
    if (!studentIdRaw || !groupName || !cycleNumberStr || !subjectName || !orderIndexStr || !scoreStr || !maxScoreStr) {
      skipped.push(`Row ${rowNumber}: incomplete`);
      continue;
    }

    const student = await prisma.student.findUnique({ where: { studentId: studentIdRaw } });
    const group = await prisma.group.findUnique({ where: { name: groupName } });
    const cycle = await prisma.cycle.findUnique({ where: { number: Number(cycleNumberStr) } });
    const subject = await prisma.subject.findUnique({ where: { name: subjectName } });

    if (!student || !group || !cycle || !subject) {
      skipped.push(`Row ${rowNumber}: unknown student/group/cycle/subject`);
      continue;
    }

    const groupCurriculum = await prisma.groupCurriculum.findUnique({
      where: { groupId_cycleId_subjectId: { groupId: group.id, cycleId: cycle.id, subjectId: subject.id } },
    });
    if (!groupCurriculum) {
      skipped.push(`Row ${rowNumber}: no matching curriculum`);
      continue;
    }

    const lesson = await prisma.lesson.findUnique({
      where: { groupCurriculumId_orderIndex: { groupCurriculumId: groupCurriculum.id, orderIndex: Number(orderIndexStr) } },
    });
    if (!lesson) {
      skipped.push(`Row ${rowNumber}: no matching lesson`);
      continue;
    }

    const score = Number(scoreStr);
    const maxScore = Number(maxScoreStr);
    const percent = (score / maxScore) * 100;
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

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!H${rowNumber}`,
      valueInputOption: "RAW",
      requestBody: { values: [["Yes"]] },
    });

    processedCount++;
  }

  return NextResponse.json({ processedCount, skipped });
}