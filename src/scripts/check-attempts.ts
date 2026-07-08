import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  const attempts = await prisma.assessmentAttempt.findMany({
    include: { student: true, lesson: true },
    orderBy: { createdAt: "desc" },
  });
  console.log(JSON.stringify(attempts, null, 2));
}

main().finally(() => prisma.$disconnect());