import "server-only"

import { prisma } from "@inner-avatar/db"
import { mobileReflectionSessionRow } from "./mobile-api"

const journalSummary = { id: true, rawText: true, inputMode: true, createdAt: true } as const

function currentReflectionWhere(userId: string) {
  return {
    userId,
    disabledAt: null,
    status: { in: ["completed", "grounded"] },
    journalEntry: { userId, isDraft: false, councilSession: null },
  }
}

export async function listMobileSavedSessions(userId: string, take: number) {
  const [legacy, current] = await Promise.all([
    prisma.councilSession.findMany({
      where: { userId, journalEntry: { userId, isDraft: false } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
      select: {
        id: true, status: true, sourceMode: true, createdAt: true, safetySnapshot: true,
        journalEntry: {
          select: {
            ...journalSummary,
            reflectionSession: { select: { status: true, responseMode: true, safetySnapshot: true, disabledAt: true } },
          },
        },
        synthesis: { select: { integratorQuestion: true, integrationStep: true } },
        feedback: { where: { userId }, take: 1, select: { id: true, feedbackType: true } },
        embodimentGateResponses: { where: { userId }, take: 1, select: { id: true } },
      },
    }),
    prisma.reflectionSession.findMany({
      where: currentReflectionWhere(userId),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
      select: {
        id: true, status: true, createdAt: true, responseMode: true, safetySnapshot: true,
        journalEntry: { select: journalSummary },
        feedback: { where: { userId }, take: 1, select: { id: true, feedbackType: true } },
        choice: { select: { id: true, userId: true } },
      },
    }),
  ])
  return [...legacy, ...current.map(({ choice, ...session }) => ({
    ...session, sourceMode: "none", synthesis: null,
    embodimentGateResponses: choice?.userId === userId ? [{ id: choice.id }] : [],
  }))]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))
    .slice(0, take)
}

export async function readMobileCurrentReflection(userId: string, id: string) {
  const reflection = await prisma.reflectionSession.findFirst({
    where: { ...currentReflectionWhere(userId), id },
    select: {
      id: true, status: true, createdAt: true, responseMode: true, safetySnapshot: true,
      choice: { select: { id: true, userId: true, text: true, createdAt: true } },
      feedback: {
        where: { userId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, feedbackType: true, note: true, createdAt: true },
      },
      journalEntry: {
        select: {
          ...journalSummary,
          avatarResponse: {
            select: {
              openingLine: true, mirror: true, patternName: true, contradiction: true,
              socraticQuestion: true, integrationStep: true, closingLine: true,
            },
          },
        },
      },
      dimensions: {
        where: { disabledAt: null },
        orderBy: { displayOrder: "asc" },
        select: { id: true, dimension: true, observationText: true, tentativeInterpretation: true },
      },
      corrections: {
        where: { userId, disabledAt: null, deletedAt: null },
        orderBy: { createdAt: "asc" },
        select: { id: true, dimension: true, correctionType: true, note: true },
      },
    },
  })
  if (!reflection) return null
  return mobileReflectionSessionRow({
    ...reflection,
    choice: reflection.choice?.userId === userId ? reflection.choice : null,
  })
}
