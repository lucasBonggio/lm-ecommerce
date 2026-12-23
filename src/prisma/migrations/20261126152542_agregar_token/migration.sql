/*
  Warnings:

  - A unique constraint covering the columns `[trackingToken]` on the table `Orden` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `trackingToken` to the `Orden` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Orden" ADD COLUMN     "trackingToken" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Orden_trackingToken_key" ON "Orden"("trackingToken");
