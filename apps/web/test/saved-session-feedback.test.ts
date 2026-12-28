import test from "node:test"
import assert from "node:assert/strict"
import { readInitialSavedSessionFeedbackType, SAVED_SESSION_FEEDBACK_TYPES } from "../src/lib/saved-session-feedback"

test("saved session feedback requires an explicit founder calibration choice", () => {
  assert.equal(readInitialSavedSessionFeedbackType(true), "")
})

test("saved session feedback keeps helpful as the default outside founder calibration", () => {
  assert.equal(readInitialSavedSessionFeedbackType(false), "helpful")
})

test("saved session feedback exposes the pilot feedback choices", () => {
  assert.deepEqual(
    SAVED_SESSION_FEEDBACK_TYPES.map(([value]) => value),
    ["helpful", "not_accurate", "too_intense", "unclear", "unsupported_source"],
  )
})

test("saved choices and feedback write to the owning model for each supported session", async () => {
  const { saveSessionChoice, removeSessionChoice, saveSessionFeedback } = await import("../src/lib/saved-session-actions")
  for (const current of [true, false]) {
    const session = { id: "session", userId: "owner", status: "completed", safetySnapshot: { severity: "none" } }
    const events: object[] = []
    const feedbackWrites: object[] = []
    const choices: Record<string, unknown>[] = []
    const tx = {
      journalEntry: {
        findFirst: async ({ where }: { where: { userId: string; isDraft: boolean } }) => {
          assert.equal(where.userId, "owner")
          assert.equal(where.isDraft, false)
          return {
            id: "entry",
            reflectionSession: current ? { ...session, responseMode: "guide" } : null,
            councilSession: current ? null : { ...session, sourceMode: "none" },
          }
        },
      },
      pilotEvent: { create: async ({ data }: { data: object }) => events.push(data) },
      [current ? "reflectionSessionFeedback" : "councilSessionFeedback"]: {
        create: async ({ data }: { data: object }) => { feedbackWrites.push(data); return { id: "feedback", ...data } },
      },
      embodimentGateResponse: {
        findFirst: async () => choices.at(-1),
        create: async ({ data }: { data: object }) => {
          const row = { ...data, id: "choice" }
          choices.push(row)
          return row
        },
        upsert: async ({ where, create, update }: { where: { reflectionSessionId: string }; create: object; update: object }) => {
          assert.equal(where.reflectionSessionId, "session")
          const row = { ...(choices[0] ?? create), ...update, id: "choice" }
          choices[0] = row
          return row
        },
        update: async ({ where, data }: { where: { id: string }; data: object }) => {
          assert.equal(where.id, "choice")
          Object.assign(choices[0], data)
          return choices[0]
        },
        deleteMany: async ({ where }: { where: Record<string, unknown> }) => {
          assert.equal(where.userId, "owner")
          assert.equal(where[current ? "reflectionSessionId" : "councilSessionId"], "session")
          choices.length = 0
          return { count: 1 }
        },
      },
    }
    const client = { $transaction: async (run: (tx: unknown) => Promise<unknown>) => run(tx) } as never
    const ref = { councilSessionId: "session" }
    for (const text of ["My first choice", "休"]) {
      const result = await saveSessionChoice("owner", { ...ref, text }, client)
      assert.equal(result?.id, "choice")
      assert.equal(choices.length, 1)
      assert.equal(choices[0]?.text, text)
    }
    assert.equal(choices[0]?.journalEntryId, "entry")
    assert.equal(choices[0]?.[current ? "reflectionSessionId" : "councilSessionId"], "session")
    const result = await saveSessionFeedback("owner", { ...ref, feedbackType: "too_intense", note: "private note" }, client)
    assert.equal(result?.journalEntryId, "entry")
    assert.deepEqual(feedbackWrites, [{
      userId: "owner", [current ? "reflectionSessionId" : "councilSessionId"]: "session",
      feedbackType: "too_intense", note: "private note",
    }])
    assert.equal(events.length, 3)
    for (const event of events) {
      assert.equal(Reflect.get(event, "journalEntryId"), "entry")
      assert.equal(Reflect.get(event, "reflectionSessionId"), undefined)
      assert.equal(Reflect.get(event, "councilSessionId"), current ? null : "session")
    }
    assert.doesNotMatch(JSON.stringify(events), /private note|My first choice|休/)
    assert.ok(await removeSessionChoice("owner", ref, client))
    assert.equal(choices.length, 0)
  }
})

test("session actions reject the wrong owner, mismatched IDs and all grounding markers", async () => {
  const { saveSessionChoice, saveSessionFeedback, ChoiceSchema } = await import("../src/lib/saved-session-actions")
  const ref = { councilSessionId: "s" }
  assert.equal(ChoiceSchema.safeParse({ ...ref, text: "  " }).success, false)
  assert.equal(ChoiceSchema.safeParse({ ...ref, text: "a".repeat(1001) }).success, false)
  for (const state of [
    null, { userId: "other" }, { id: "wrong" }, { status: "grounded" }, { status: "pending" },
    { responseMode: "grounding" }, { disabledAt: new Date() },
    { safetySnapshot: { severity: "high" } }, { safetySnapshot: { allowReflectiveFlow: false } },
  ]) {
    const tx = {
      journalEntry: {
        findFirst: async () => state && ({
          id: "entry", councilSession: null,
          reflectionSession: { id: "s", userId: "owner", status: "completed", responseMode: "guide", ...state },
        }),
      },
    }
    const client = { $transaction: async (run: (tx: unknown) => Promise<unknown>) => run(tx) } as never
    assert.equal(await saveSessionChoice("owner", { ...ref, text: "Pause" }, client), null)
    assert.equal(await saveSessionFeedback("owner", { ...ref, feedbackType: "unclear" }, client), null)
  }
})
