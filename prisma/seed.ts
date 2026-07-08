import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.group.createMany({
    data: [
      { name: "Seeding", sortOrder: 1 },
      { name: "Budding", sortOrder: 2 },
      { name: "Blooming", sortOrder: 3 },
      { name: "Flowering", sortOrder: 4 },
    ],
    skipDuplicates: true,
  });

  await prisma.subject.createMany({
    data: [
      { name: "Reading Comprehension" },
      { name: "Math" },
      { name: "Writing" },
      { name: "Grammar" },
      { name: "Reading Fluency" },
    ],
    skipDuplicates: true,
  });

  await prisma.cycle.createMany({
    data: [
      { number: 1, startDate: new Date("2026-06-01"), endDate: new Date("2026-07-19") },
      { number: 2, startDate: new Date("2026-07-20"), endDate: new Date("2026-09-06") },
      { number: 3, startDate: new Date("2026-09-07"), endDate: new Date("2026-10-25") },
      { number: 4, startDate: new Date("2026-10-26"), endDate: new Date("2026-12-13") },
      { number: 5, startDate: new Date("2026-12-14"), endDate: new Date("2027-01-31") },
      { number: 6, startDate: new Date("2027-02-01"), endDate: new Date("2027-03-21") },
      { number: 7, startDate: new Date("2027-03-22"), endDate: new Date("2027-05-09") },
    ],
    skipDuplicates: true,
  });

  const budding = await prisma.group.findUnique({ where: { name: "Budding" } });

await prisma.student.upsert({
  where: { studentId: "ML160" },
  update: {},
  create: {
    studentId: "ML160",
    name: "Prince",
    authUserId: "50a3abb4-1df4-4450-ae85-87f23f428bb2",
    groupId: budding!.id,
  },
});
const cycle1 = await prisma.cycle.findUnique({ where: { number: 1 } });
const reading = await prisma.subject.findUnique({ where: { name: "Reading Comprehension" } });
const writing = await prisma.subject.findUnique({ where: { name: "Writing" } });

const readingCurriculum = await prisma.groupCurriculum.upsert({
  where: {
    groupId_cycleId_subjectId: {
      groupId: budding!.id,
      cycleId: cycle1!.id,
      subjectId: reading!.id,
    },
  },
  update: {},
  create: {
    groupId: budding!.id,
    cycleId: cycle1!.id,
    subjectId: reading!.id,
  },
});

const writingCurriculum = await prisma.groupCurriculum.upsert({
  where: {
    groupId_cycleId_subjectId: {
      groupId: budding!.id,
      cycleId: cycle1!.id,
      subjectId: writing!.id,
    },
  },
  update: {},
  create: {
    groupId: budding!.id,
    cycleId: cycle1!.id,
    subjectId: writing!.id,
  },
});

await prisma.lesson.createMany({
  data: [
    { groupCurriculumId: readingCurriculum.id, title: "Finding the Main Idea", orderIndex: 1, masteryGoalPct: 80 },
    { groupCurriculumId: readingCurriculum.id, title: "Making Inferences", orderIndex: 2, masteryGoalPct: 80 },
    { groupCurriculumId: readingCurriculum.id, title: "Author's Purpose", orderIndex: 3, masteryGoalPct: 80 },
    { groupCurriculumId: writingCurriculum.id, title: "Writing a Topic Sentence", orderIndex: 1, masteryGoalPct: 80 },
    { groupCurriculumId: writingCurriculum.id, title: "Supporting Details", orderIndex: 2, masteryGoalPct: 80 },
  ],
  skipDuplicates: true,
});

await prisma.teacher.upsert({
  where: { email: "princejebastin123@gmail.com" },
  update: {},
  create: {
    authUserId: "e7980e2d-6d51-4822-bb6d-1af26effcd1f",
    name: "Prince Jebastin",
    email: "princejebastin123@gmail.com",
  },
});

await prisma.teacher.upsert({
  where: { email: "sakhi@seekhshala.org" },
  update: {},
  create: {
    authUserId: "f2532e44-d831-40b7-bd2a-5c248e9bee0c",
    name: "Sakhi Sinha",
    email: "sakhi@seekhshala.org",
  },
});


  console.log("Seed data inserted successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

