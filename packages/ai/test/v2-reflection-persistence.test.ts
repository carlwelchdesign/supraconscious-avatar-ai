import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..")
const schema = readFileSync(resolve(repoRoot, "packages/db/prisma/schema.prisma"), "utf8")
const migration = readFileSync(
  resolve(repoRoot, "packages/db/prisma/migrations/20260807023000_v2_reflection_persistence/migration.sql"),
  "utf8",
)
const rollback = readFileSync(
  resolve(repoRoot, "packages/db/prisma/migrations/20260807023000_v2_reflection_persistence/rollback.sql"),
  "utf8",
)

test("v2 persistence models selected dimensions separately from legacy council records", () => {
  for (const model of [
    "ReflectionSession",
    "DimensionReflection",
    "GuideSynthesis",
    "ReflectionCapacityProfile",
    "ReflectionCorrection",
    "DoctrineVersion",
    "CuratedPrompt",
    "CuratedPromptDimension",
    "CuratedPromptAssignment",
  ]) {
    assert.match(schema, new RegExp(`model ${model} \\{`))
  }

  assert.match(schema, /@@unique\(\[reflectionSessionId, dimension\]\)/)
  assert.match(schema, /@@unique\(\[reflectionSessionId, displayOrder\]\)/)
  assert.match(schema, /model CouncilSession \{/)
  assert.match(schema, /model CouncilMessage \{/)
  assert.match(schema, /model CouncilSynthesis \{/)
})

test("v2 migration is additive and never reinterprets legacy records", () => {
  for (const legacyTable of [
    "CouncilSession",
    "CouncilMessage",
    "CouncilSynthesis",
    "GeneratedPrompt",
    "AvatarStageConfig",
  ]) {
    assert.equal(migration.includes(`DROP TABLE \"${legacyTable}\"`), false)
    assert.equal(migration.includes(`ALTER TABLE \"${legacyTable}\"`), false)
    assert.equal(migration.includes(`UPDATE \"${legacyTable}\"`), false)
  }

  assert.match(migration, /CREATE TABLE "ReflectionSession"/)
  assert.match(migration, /CREATE TABLE "DimensionReflection"/)
  assert.match(migration, /ON DELETE CASCADE/)
})

test("v2 rollback removes only additive persistence surfaces", () => {
  assert.match(rollback, /DROP TABLE IF EXISTS "ReflectionSession"/)
  assert.match(rollback, /DROP COLUMN IF EXISTS "reflectionSessionId"/)

  for (const legacyTable of ["CouncilSession", "CouncilMessage", "CouncilSynthesis", "GeneratedPrompt"]) {
    assert.equal(rollback.includes(`DROP TABLE IF EXISTS \"${legacyTable}\"`), false)
  }
})

test("prompt provenance remains queryable across source, dimension, modality, approval, and version", () => {
  assert.match(schema, /sourceDocumentId\s+String\?/)
  assert.match(schema, /@@index\(\[dimension\]\)/)
  assert.match(schema, /@@index\(\[modality\]\)/)
  assert.match(schema, /@@index\(\[approvalState\]\)/)
  assert.match(schema, /@@unique\(\[stableKey, version\]\)/)
})

test("current feedback and editable choices belong to the reflection and cascade with it", () => {
  const feedbackModel = schema.match(/model ReflectionSessionFeedback \{([\s\S]+?)\n\}/)?.[1] ?? ""
  assert.match(feedbackModel, /reflectionSessionId\s+String\s/)
  assert.match(feedbackModel, /reflectionSession\s+ReflectionSession\s+@relation\(fields: \[reflectionSessionId\], references: \[id\], onDelete: Cascade\)/)
  assert.match(feedbackModel, /user\s+User\s+@relation\(fields: \[userId\], references: \[id\], onDelete: Cascade\)/)
  const actionModel = schema.match(/model EmbodimentGateResponse \{([\s\S]+?)\n\}/)?.[1] ?? ""
  assert.match(actionModel, /journalEntry\s+JournalEntry\?\s+@relation\(fields: \[journalEntryId\], references: \[id\], onDelete: Cascade\)/)
  assert.match(actionModel, /reflectionSessionId\s+String\?\s+@unique/)
  assert.match(actionModel, /reflectionSession\s+ReflectionSession\?\s+@relation\(fields: \[reflectionSessionId\], references: \[id\], onDelete: Cascade\)/)
  const sql = readFileSync(
    resolve(repoRoot, "packages/db/prisma/migrations/20261215000000_reflection_feedback_choices/migration.sql"),
    "utf8",
  )
  assert.match(sql, /CREATE TABLE "ReflectionSessionFeedback"/)
  assert.match(sql, /REFERENCES "JournalEntry"\("id"\) ON DELETE CASCADE/)
  assert.match(sql, /ALTER TABLE "EmbodimentGateResponse" ADD COLUMN\s+"reflectionSessionId" TEXT/)
  assert.equal((sql.match(/REFERENCES "ReflectionSession"\("id"\) ON DELETE CASCADE/g) ?? []).length, 2)
  assert.doesNotMatch(sql, /^\s*(?:DROP\s+(?:TABLE|COLUMN)|DELETE|TRUNCATE|UPDATE)\b/im)
})

test("new corrections are unavailable for grounded, disabled, or incomplete sessions", async () => {
  const { recordReflectionCorrection } = await import("../src/reflection-persistence.js")
  for (const state of [
    { status: "grounded" },
    { responseMode: "grounding" },
    { safetySnapshot: { severity: "high" } },
    { safetySnapshot: { allowReflectiveFlow: false } },
    { disabledAt: new Date() },
    { status: "pending" },
  ]) {
    const tx = {
      reflectionSession: {
        findFirst: async () => ({ id: "s", status: "completed", responseMode: "guide", ...state }),
      },
      reflectionCorrection: { create: () => assert.fail("unexpected correction") },
    }
    const client = { $transaction: async (run: (tx: unknown) => Promise<unknown>) => run(tx) } as never
    assert.equal(await recordReflectionCorrection({ userId: "owner", reflectionSessionId: "s", correctionType: "prefer" }, client), null)
  }
})
