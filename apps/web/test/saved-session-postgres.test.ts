// From the repo root with a disposable, migrated loopback database, run
// REFLECTION_TEST_DATABASE_URL='postgresql://inner_avatar@127.0.0.1:55439/ia_test_choices?sslmode=disable' node_modules/.bin/tsx --test apps/web/test/saved-session-postgres.test.ts
// All fixtures and writes roll back together. No external services or existing accounts are used.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import test from "node:test"
import { prisma } from "@inner-avatar/db"
import { clearReflectionDiagnostics, deleteAccountRecords } from "../src/lib/account-deletion"
import { saveSessionChoice, saveSessionFeedback } from "../src/lib/saved-session-actions"

const database = process.env.REFLECTION_TEST_DATABASE_URL

test("saved choices survive legacy edits and disappear on entry and account deletion", { skip: !database }, async () => {
  const url = new URL(database!)
  assert.equal(url.hostname, "127.0.0.1")
  assert.match(url.pathname, /^\/(?:ia_protect|ia_test)_[a-z0-9_]+$/)
  assert.ok([...url.searchParams.keys()].every((key) => key === "sslmode"))
  process.env.DATABASE_URL = database
  const marker = randomUUID()
  const rollback = new Error("roll back synthetic saved-session test")
  try {
    await assert.rejects(prisma.$transaction(async (tx) => {
      const client = { $transaction: (run: (client: typeof tx) => unknown) => run(tx) } as Pick<typeof prisma, "$transaction">
      const email = marker + "@example.invalid"
      const { id: userId } = await tx.user.create({ data: { email } })
      const entry = () => tx.journalEntry.create({ data: { userId, rawText: "Synthetic reflection" } })
      const version = await tx.doctrineVersion.create({ data: { version: marker, contentChecksum: marker } })
      const safetySnapshot = { severity: "none", allowReflectiveFlow: true }
      const historical = { userId, journalEntryId: (await entry()).id }
      const legacy = await tx.councilSession.create({ data: { ...historical, observerSignal: {}, safetySnapshot } })
      const owner = { ...historical, councilSessionId: legacy.id }
      const old = await tx.embodimentGateResponse.create({ data: { ...owner, text: "earlier", createdAt: new Date(0) } })
      const latest = await tx.embodimentGateResponse.create({ data: { ...owner, text: "latest" } })
      const ref = { councilSessionId: legacy.id }
      assert.equal((await saveSessionChoice(userId, { ...ref, text: "edited" }, client))?.id, latest.id)
      assert.equal((await tx.embodimentGateResponse.findUniqueOrThrow({ where: { id: old.id } })).text, "earlier")
      assert.equal(await tx.embodimentGateResponse.count({ where: owner }), 2)
      await tx.journalEntry.delete({ where: { id: historical.journalEntryId } })
      assert.equal(await tx.embodimentGateResponse.count({ where: { userId } }), 0)

      const unrelated = await tx.generationTrace.create({
        data: { userId, traceType: "prompt", outputJson: { private: marker } },
      })
      for (const removeEntry of [true, false]) {
        const journalEntryId = (await entry()).id
        const current = await tx.reflectionSession.create({
          data: { journalEntryId, userId, doctrineVersionId: version.id, safetySnapshot },
        })
        const handle = { councilSessionId: current.id }
        await saveSessionChoice(userId, { ...handle, text: "pause" }, client)
        await saveSessionFeedback(userId, { ...handle, feedbackType: "helpful", note: "private" }, client)
        const trace = await tx.generationTrace.create({
          data: { userId, reflectionSessionId: current.id, traceType: "dimension_selection", inputHash: marker, outputJson: { private: marker } },
        })
        assert.equal(await tx.reflectionSessionFeedback.count({ where: { userId } }), 1)
        assert.equal(await tx.embodimentGateResponse.count({ where: { userId } }), 1)
        const events = await tx.pilotEvent.findMany({ where: { userId, journalEntryId } })
        assert.equal(events.length, 2)
        if (removeEntry) {
          await clearReflectionDiagnostics(tx, userId, journalEntryId)
          await tx.journalEntry.delete({ where: { id: journalEntryId } })
        } else {
          await deleteAccountRecords(tx, {
            userId, email, stripeCleanup: { stripeConfigured: false, customerDeleted: false, canceledSubscriptions: 0 },
          })
          assert.equal(await tx.user.count({ where: { id: userId } }), 0)
        }
        const other = await tx.generationTrace.findUniqueOrThrow({ where: { id: unrelated.id } })
        assert.deepEqual(other.outputJson, removeEntry ? { private: marker } : null)
        assert.equal(await tx.pilotEvent.count({
          where: { id: { in: events.map(({ id }) => id) }, journalEntryId: null, safetySeverity: null },
        }), 2)
        const retained = await tx.generationTrace.findUniqueOrThrow({ where: { id: trace.id } })
        assert.equal(retained.userId, removeEntry ? userId : null)
        assert.equal(retained.reflectionSessionId, null)
        assert.equal(retained.outputJson, null)
        assert.equal(retained.inputHash, null)
        assert.equal(await tx.reflectionSessionFeedback.count({ where: { userId } }), 0)
        assert.equal(await tx.embodimentGateResponse.count({ where: { userId } }), 0)
      }
      throw rollback
    }), (error) => error === rollback)
    assert.equal(await prisma.doctrineVersion.count({ where: { version: marker } }), 0)
  } finally {
    await prisma.$disconnect()
  }
})
