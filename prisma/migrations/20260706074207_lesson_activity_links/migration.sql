/*
  Warnings:

  - You are about to drop the column `assessmentUrl` on the `Lesson` table. All the data in the column will be lost.
  - You are about to drop the column `worksheetUrl` on the `Lesson` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Lesson" DROP COLUMN "assessmentUrl",
DROP COLUMN "worksheetUrl",
ADD COLUMN     "iDoUrl" TEXT,
ADD COLUMN     "weDoUrl" TEXT,
ADD COLUMN     "youDoUrl" TEXT;
