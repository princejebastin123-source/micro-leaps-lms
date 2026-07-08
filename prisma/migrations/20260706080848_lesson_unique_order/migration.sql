/*
  Warnings:

  - A unique constraint covering the columns `[groupCurriculumId,orderIndex]` on the table `Lesson` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Lesson_groupCurriculumId_orderIndex_key" ON "Lesson"("groupCurriculumId", "orderIndex");
