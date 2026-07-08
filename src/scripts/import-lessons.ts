import "dotenv/config";
import { google } from "googleapis";
import { prisma } from "../lib/prisma";
import path from "path";

const SPREADSHEET_ID = "1pRT01I5sNrx9g9_hPBtxZ6XxDgF5LTdUEg8dIK10J-I";
const SHEET_RANGE = "Student Lessons!A2:J";

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(process.cwd(), "prisma/google-credentials.json"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: SHEET_RANGE,
  });

  const rows = response.data.values ?? [];
  console.log(`Found ${rows.length} rows.`);

  for (const row of rows) {
    const [groupName, cycleNumberStr, subjectName, title, orderStr, masteryStr, videoUrl, iDoUrl, weDoUrl, youDoUrl] = row;

    if (!groupName || !cycleNumberStr || !subjectName || !title) {
      console.log("Skipping incomplete row:", row);
      continue;
    }

    const group = await prisma.group.findUnique({ where: { name: groupName } });
    const cycle = await prisma.cycle.findUnique({ where: { number: Number(cycleNumberStr) } });
    const subject = await prisma.subject.findUnique({ where: { name: subjectName } });

    if (!group || !cycle || !subject) {
      console.log(`Skipping row — unknown Group/Cycle/Subject:`, row);
      continue;
    }

    const groupCurriculum = await prisma.groupCurriculum.upsert({
      where: {
        groupId_cycleId_subjectId: {
          groupId: group.id,
          cycleId: cycle.id,
          subjectId: subject.id,
        },
      },
      update: {},
      create: {
        groupId: group.id,
        cycleId: cycle.id,
        subjectId: subject.id,
      },
    });

    await prisma.lesson.upsert({
      where: {
        groupCurriculumId_orderIndex: {
          groupCurriculumId: groupCurriculum.id,
          orderIndex: Number(orderStr),
        },
      },
      update: {
        title,
        masteryGoalPct: Number(masteryStr),
        videoUrl: videoUrl || null,
        iDoUrl: iDoUrl || null,
        weDoUrl: weDoUrl || null,
        youDoUrl: youDoUrl || null,
      },
      create: {
        groupCurriculumId: groupCurriculum.id,
        title,
        orderIndex: Number(orderStr),
        masteryGoalPct: Number(masteryStr),
        videoUrl: videoUrl || null,
        iDoUrl: iDoUrl || null,
        weDoUrl: weDoUrl || null,
        youDoUrl: youDoUrl || null,
      },
    });

    console.log(`Synced: ${groupName} / Cycle ${cycleNumberStr} / ${subjectName} / ${title}`);
  }

  console.log("Import complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());