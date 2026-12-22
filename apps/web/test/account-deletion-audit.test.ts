import { test } from "node:test"
import { Prisma } from "@inner-avatar/db"
import assert from "node:assert"
import { buildAccountDeletionAuditMetadata, hashAccountEmailForAudit } from "../src/lib/account-deletion-audit"

test("account deletion audit metadata keeps a stable email hash without raw email", () => {
  const metadata = buildAccountDeletionAuditMetadata({
    email: " CarlWelchDesign+Supra@gmail.com ",
    stripeCleanup: { stripeConfigured: true, customerDeleted: true, canceledSubscriptions: 1 },
  })

  assert.equal(metadata.emailHash, hashAccountEmailForAudit("carlwelchdesign+supra@gmail.com"))
  assert.equal(metadata.selfService, true)
  assert.deepEqual(metadata.stripeCleanup, { stripeConfigured: true, customerDeleted: true, canceledSubscriptions: 1 })
  assert.equal(JSON.stringify(metadata).includes("CarlWelchDesign+Supra@gmail.com"), false)
  assert.equal(JSON.stringify(metadata).includes("carlwelchdesign+supra@gmail.com"), false)
})

test("account removal detaches only the owner's traces and events before the user cascade", async () => {
  const { deleteAccountRecords } = await import("../src/lib/account-deletion")
  const writes: Array<[string, unknown]> = []
  const tx = {
    auditLog: { create: async (args: unknown) => writes.push(["audit", args]) },
    generationTrace: { updateMany: async (args: unknown) => writes.push(["traces", args]) },
    pilotEvent: { updateMany: async (args: unknown) => writes.push(["events", args]) },
    user: { delete: async (args: unknown) => writes.push(["delete", args]) },
  } as never
  await deleteAccountRecords(tx, {
    userId: "owner",
    email: "synthetic@example.invalid",
    stripeCleanup: { stripeConfigured: false, customerDeleted: false, canceledSubscriptions: 0 },
  })
  assert.equal(writes[0]?.[0], "audit")
  assert.equal(JSON.stringify(writes).includes("synthetic@example.invalid"), false)
  assert.deepStrictEqual(writes.slice(1), [
    ["traces", { where: { userId: "owner" }, data: {
      reflectionSessionId: null, councilSessionId: null, sourceChunkId: null, inputHash: null,
      outputJson: Prisma.DbNull, tokenUsage: Prisma.DbNull, fallbackReason: null,
    } }],
    ["events", { where: { userId: "owner" }, data: {
      reflectionSessionId: null, councilSessionId: null, journalEntryId: null,
      properties: Prisma.DbNull, inputHash: null, requestId: null, featureFlags: Prisma.DbNull, safetySeverity: null,
    } }],
    ["delete", { where: { id: "owner" } }],
  ])
})
