import { prisma } from "@inner-avatar/db"

export function findLatestJournalDraft(userId: string) {
  return prisma.journalEntry.findFirst({
    where: { userId, isDraft: true },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    select: { id: true, rawText: true },
  })
}
