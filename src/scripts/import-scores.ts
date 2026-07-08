import "dotenv/config";
import { google } from "googleapis";
import { prisma } from "../lib/prisma";
import path from "path";

const SPREADSHEET_ID = "1pRT01I5sNrx9g9_hPBtxZ6XxDgF5LTdUEg8dIK10J-I";
const SHEET_NAME = "MasterTracker";
const SHEET_RANGE = `${SHEET_NAME}!A2:H`;

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(process.cwd(), "prisma/google-credentials.json"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({ spreadsheetId: SPREADSHEET_ID, range: SHEET_RANGE });
  const rows = response.data.values ?? [];

  let processedCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 2; // sheet rows start at 2 (row 1 is headers)
    const [studentIdRaw, groupName, cycleNumberStr, subjectName, orderIndexStr, scoreStr, maxScoreStr, processed] = row;

    if (processed === "Yes") continue;

    if (!studentIdRaw || !groupName || !cycleNumberStr || !subjectName || !orderIndexStr || !scoreStr || !maxScoreStr) {
      console.log(`Row ${rowNumber}: skipping incomplete row`, row);
      continue;
    }

    const student = await prisma.student.findUnique({ where: { studentId: studentIdRaw } });
    const group = await prisma.group.findUnique({ where: { name: groupName } });
    const cycle = await prisma.cycle.findUnique({ where: { number: Number(cycleNumberStr) } });
    const subject = await prisma.subject.findUnique({ where: { name: subjectName } });

    if (!student || !group || !cycle || !subject) {
      console.log(`Row ${rowNumber}: skipping — unknown student/group/cycle/subject`, row);
      continue;
    }

    const groupCurriculum = await prisma.groupCurriculum.findUnique({
      where: { groupId_cycleId_subjectId: { groupId: group.id, cycleId: cycle.id, subjectId: subject.id } },
    });
    if (!groupCurriculum) {
      console.log(`Row ${rowNumber}: skipping — no matching curriculum`, row);
      continue;
    }

    const lesson = await prisma.lesson.findUnique({
      where: { groupCurriculumId_orderIndex: { groupCurriculumId: groupCurriculum.id, orderIndex: Number(orderIndexStr) } },
    });
    if (!lesson) {
      console.log(`Row ${rowNumber}: skipping — no matching lesson`, row);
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
    console.log(`Row ${rowNumber}: synced ${studentIdRaw} — ${score}/${maxScore} (${passed ? "PASSED" : "retry"})`);
  }

  console.log(`Done. ${processedCount} new row(s) processed.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());