import { z } from "zod"
import { canRespondToSession, emitPilotEvent, type ReflectionPersistenceTransaction } from "@inner-avatar/ai"
import { prisma } from "@inner-avatar/db"
import { SAVED_SESSION_FEEDBACK_TYPES } from "./saved-session-feedback"

type Client = Pick<typeof prisma, "$transaction">

// Existing web and Flutter clients send both types of session ID under this name.
export const SessionReferenceSchema = z.object({
  councilSessionId: z.string().trim().min(1),
  journalEntryId: z.string().trim().min(1).optional(),
})
export const RemoveChoiceSchema = SessionReferenceSchema.extend({ responseId: z.string().min(1).optional() })
export const ChoiceSchema = RemoveChoiceSchema.extend({ text: z.string().trim().min(1).max(1000) })
export const FeedbackSchema = SessionReferenceSchema.extend({
  feedbackType: z.enum(SAVED_SESSION_FEEDBACK_TYPES.map(([value]) => value)),
  note: z.string().trim().max(500).optional(),
})

const state = { id: true, userId: true, status: true, safetySnapshot: true } as const

async function resolveSession(
  tx: ReflectionPersistenceTransaction,
  userId: string,
  { councilSessionId: id, journalEntryId }: z.infer<typeof SessionReferenceSchema>,
) {
  const entry = await tx.journalEntry.findFirst({
    where: {
      id: journalEntryId, userId, isDraft: false,
      OR: [{ reflectionSession: { id, userId } }, { councilSession: { id, userId } }],
    },
    select: {
      id: true,
      reflectionSession: { select: { ...state, responseMode: true, disabledAt: true } },
      councilSession: { select: { ...state, sourceMode: true } },
    },
  })
  if (!entry || (journalEntryId && entry.id !== journalEntryId)) return null

  const current = entry.reflectionSession
  const legacy = entry.councilSession
  // Entries that already have a Council session keep its ID and historical responses.
  const session = legacy ?? current
  if (!session || session.id !== id || session.userId !== userId) return null
  const safety = session.safetySnapshot as { severity?: string } | null
  return {
    userId,
    journalEntryId: entry.id,
    councilSessionId: legacy?.id ?? null,
    reflectionSessionId: legacy ? null : current?.id ?? null,
    sourceMode: legacy?.sourceMode ?? "none",
    safetySeverity: safety?.severity ?? "unknown",
    canRespond: canRespondToSession(session) && (!current || canRespondToSession(current)),
  }
}

export async function saveSessionFeedback(userId: string, body: z.infer<typeof FeedbackSchema>, client: Client = prisma) {
  return client.$transaction(async (tx) => {
    const session = await resolveSession(tx, userId, body)
    if (!session?.canRespond) return null
    const data = { userId, feedbackType: body.feedbackType, note: body.note || null }
    const feedback = session.councilSessionId
      ? await tx.councilSessionFeedback.create({ data: { ...data, councilSessionId: session.councilSessionId } })
      : await tx.reflectionSessionFeedback.create({ data: { ...data, reflectionSessionId: body.councilSessionId } })

    await emitPilotEvent({
      ...session,
      eventName: "user_feedback_submitted",
      properties: { feedbackType: body.feedbackType, hasNote: Boolean(body.note), savedEntry: true },
    }, tx)
    return {
      journalEntryId: session.journalEntryId,
      feedback: { id: feedback.id, feedbackType: feedback.feedbackType, hasNote: Boolean(feedback.note) },
    }
  })
}

export async function saveSessionChoice(userId: string, body: z.infer<typeof ChoiceSchema>, client: Client = prisma) {
  return client.$transaction(async (tx) => {
    const session = await resolveSession(tx, userId, body)
    if (!session?.canRespond) return null
    const { journalEntryId, councilSessionId, reflectionSessionId } = session
    const owner = { userId, journalEntryId, councilSessionId, reflectionSessionId }
    const data = { text: body.text }
    const select = { id: true }
    let result
    if (body.responseId) {
      const edited = await tx.embodimentGateResponse.updateMany({ where: { ...owner, id: body.responseId }, data })
      if (!edited.count) return null
      result = { id: body.responseId }
    } else if (reflectionSessionId) {
      result = await tx.embodimentGateResponse.upsert({
        where: { reflectionSessionId, userId, journalEntryId },
        create: { ...owner, ...data },
        update: data,
        select,
      })
    } else {
      // Old clients sent only a session ID. Edit the latest choice without touching older ones.
      const previous = await tx.embodimentGateResponse.findFirst({
        where: owner, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select,
      })
      result = previous
        ? await tx.embodimentGateResponse.update({ where: { id: previous.id, AND: owner }, data, select })
        : await tx.embodimentGateResponse.create({ data: { ...owner, ...data }, select })
    }
    await emitPilotEvent({
      ...session,
      eventName: "embodiment_gate_saved",
      properties: { responseLength: body.text.length },
    }, tx)
    return result
  })
}

export async function removeSessionChoice(userId: string, body: z.infer<typeof RemoveChoiceSchema>, client: Client = prisma) {
  return client.$transaction(async (tx) => {
    const session = await resolveSession(tx, userId, body)
    if (!session) return false
    const { journalEntryId, councilSessionId, reflectionSessionId } = session
    const owner = { userId, journalEntryId, councilSessionId, reflectionSessionId }
    let id = body.responseId
    if (councilSessionId && !id) {
      const latest = await tx.embodimentGateResponse.findFirst({
        where: owner, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: { id: true },
      })
      if (!latest) return true
      id = latest.id
    }
    await tx.embodimentGateResponse.deleteMany({ where: { ...owner, id } })
    return true
  })
}
