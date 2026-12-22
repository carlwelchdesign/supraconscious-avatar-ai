"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { clearReflectionDiagnostics } from "@/lib/account-deletion"
import { FeedbackSchema, saveSessionFeedback } from "@/lib/saved-session-actions"
import { emitPilotEvent } from "@inner-avatar/ai"
import { prisma } from "@inner-avatar/db"
import { requireJournalAccessUser } from "@/lib/journal-access"

export async function submitSavedSessionFeedbackAction(formData: FormData) {
  const user = await requireJournalAccessUser()
  const parsed = FeedbackSchema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    redirect("/dashboard?feedback=invalid")
  }

  const session = await saveSessionFeedback(user.id, parsed.data)
  if (!session) redirect("/dashboard?feedback=session_missing")

  revalidatePath(`/journal/${session.journalEntryId}`)
  revalidatePath("/dashboard")
  redirect(`/journal/${session.journalEntryId}?feedback=saved`)
}

export async function deleteJournalEntryAction(formData: FormData) {
  const user = await requireJournalAccessUser()
  const entryId = String(formData.get("journalEntryId") ?? "")
  if (!entryId) redirect("/dashboard?delete=invalid")
  const entry = await prisma.journalEntry.findFirst({
    where: { id: entryId, userId: user.id },
    select: { id: true, rawText: true },
  })
  if (!entry) redirect("/dashboard?delete=missing")
  const inputHash = await hashForAudit(entry.rawText)

  await prisma.$transaction(async (tx) => {
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "journal_entry.delete",
        targetType: "JournalEntry",
        targetId: entry.id,
        reason: "User deleted journal entry.",
        metadata: { inputHash },
      },
    })
    await clearReflectionDiagnostics(tx, user.id, entry.id)
    await tx.journalEntry.delete({ where: { id: entry.id, userId: user.id } })
  })
  await emitPilotEvent({
    eventName: "journal_entry_deleted",
    userId: user.id,
    inputHash,
    properties: { deletedByUser: true },
  })

  redirect("/dashboard")
}

async function hashForAudit(value: string) {
  const { createHash } = await import("node:crypto")
  return createHash("sha256").update(value).digest("hex")
}
