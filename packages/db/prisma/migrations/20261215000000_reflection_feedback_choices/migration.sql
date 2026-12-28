BEGIN;

-- Keep a choice attached to its entry until both are removed. SET NULL here
-- would conflict with the ReflectionSession cascade on the same choice.
ALTER TABLE "EmbodimentGateResponse"
  DROP CONSTRAINT "EmbodimentGateResponse_journalEntryId_fkey",
  ADD CONSTRAINT "EmbodimentGateResponse_journalEntryId_fkey"
    FOREIGN KEY ("journalEntryId") REFERENCES "JournalEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "EmbodimentGateResponse" ADD COLUMN "reflectionSessionId" TEXT;

-- CreateTable
CREATE TABLE "ReflectionSessionFeedback" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reflectionSessionId" TEXT NOT NULL,
    "feedbackType" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReflectionSessionFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReflectionSessionFeedback_userId_idx" ON "ReflectionSessionFeedback"("userId");

-- CreateIndex
CREATE INDEX "ReflectionSessionFeedback_reflectionSessionId_createdAt_idx" ON "ReflectionSessionFeedback"("reflectionSessionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "EmbodimentGateResponse_reflectionSessionId_key" ON "EmbodimentGateResponse"("reflectionSessionId");

-- AddForeignKey
ALTER TABLE "EmbodimentGateResponse" ADD CONSTRAINT "EmbodimentGateResponse_reflectionSessionId_fkey" FOREIGN KEY ("reflectionSessionId") REFERENCES "ReflectionSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReflectionSessionFeedback" ADD CONSTRAINT "ReflectionSessionFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReflectionSessionFeedback" ADD CONSTRAINT "ReflectionSessionFeedback_reflectionSessionId_fkey" FOREIGN KEY ("reflectionSessionId") REFERENCES "ReflectionSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
