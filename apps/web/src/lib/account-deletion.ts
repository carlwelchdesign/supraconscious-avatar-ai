import { Prisma } from "@inner-avatar/db"
import { buildAccountDeletionAuditMetadata, type AccountDeletionAuditMetadataInput } from "./account-deletion-audit"

export async function deleteAccountRecords(
  tx: Prisma.TransactionClient,
  input: AccountDeletionAuditMetadataInput & { userId: string },
) {
  const { userId } = input
  await tx.auditLog.create({
    data: {
      actorId: userId,
      action: "account.delete_self",
      targetType: "User",
      targetId: userId,
      reason: "User deleted account from settings.",
      metadata: buildAccountDeletionAuditMetadata(input),
    },
  })

  await clearReflectionDiagnostics(tx, userId)
  await tx.user.delete({ where: { id: userId } })
}

// A user and their sessions both have SET NULL links to diagnostics. Clear the
// session links before the user cascade and strip content from retained rows.
export async function clearReflectionDiagnostics(tx: Prisma.TransactionClient, userId: string, journalEntryId?: string) {
  const sessionFilters = journalEntryId !== undefined
    ? [{ reflectionSession: { journalEntryId } }, { councilSession: { journalEntryId } }]
    : []
  await tx.generationTrace.updateMany({
    where: { userId, ...(journalEntryId !== undefined && { OR: sessionFilters }) },
    data: {
      reflectionSessionId: null, councilSessionId: null, sourceChunkId: null, inputHash: null,
      outputJson: Prisma.DbNull, tokenUsage: Prisma.DbNull, fallbackReason: null,
    },
  })
  await tx.pilotEvent.updateMany({
    where: { userId, ...(journalEntryId !== undefined && { OR: [{ journalEntryId }, ...sessionFilters] }) },
    data: {
      reflectionSessionId: null, councilSessionId: null, journalEntryId: null,
      properties: Prisma.DbNull, inputHash: null, requestId: null, featureFlags: Prisma.DbNull, safetySeverity: null,
    },
  })
}
