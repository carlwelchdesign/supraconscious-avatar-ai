import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("completed reflection separates member, Guide, source, and member-action evidence", () => {
  const page = read("src/app/(app)/journal/[entryId]/page.tsx")
  assert.match(page, /tone="member"/)
  assert.match(page, /tone="guide"/)
  assert.match(page, /tone="source"/)
  assert.match(page, /tone="action"/)
  assert.match(page, /ProvenanceLine/)
  assert.match(page, /MemberActionEditor/)
  assert.doesNotMatch(page, /confidence/i)
})

test("selected dimensions are equal, tentative, correctable, and restorable", () => {
  const evidence = read("src/components/reflection/reflection-evidence.tsx")
  const actions = read("src/components/reflection/correction-actions.tsx")
  assert.match(evidence, /selectionLabel/)
  assert.match(evidence, /interpretationLabel/)
  assert.match(actions, /correctionType/)
  assert.match(actions, /correctionText/)
  assert.match(actions, /save\("correct", correctionText\)/)
  assert.match(actions, /memberCorrection/)
  assert.match(actions, /method: "DELETE"/)
  assert.match(actions, /aria-live="polite"/)
  assert.doesNotMatch(evidence, /confidence|score|rank/i)
})

test("reflection corrections and restores remain owner scoped", () => {
  const route = read("src/app/api/reflections/corrections/route.ts")
  assert.match(route, /requireJournalAccessUser/)
  assert.match(route, /userId: user\.id/)
  assert.match(route, /disabledAt: null, deletedAt: null/)
})

test("the current reflection choice editor exposes save, skip, edit, and removal independently of feedback", () => {
  const page = read("src/app/(app)/journal/[entryId]/page.tsx")
  const editor = read("src/components/reflection/member-action-editor.tsx")
  assert.match(page, /canRespondToSession/)
  assert.match(page, /reflectionSession\?\.choice/)
  assert.match(page, /id="carry-forward"/)
  assert.doesNotMatch(page, /councilSessionId=\{entry\.councilSession\.id\}/)
  assert.match(editor, /labels\.skip/)
  assert.match(editor, /labels\.edit/)
  assert.match(editor, /labels\.remove/)
  assert.match(editor, /"DELETE"/)
  assert.match(editor, /responseId/)
  assert.match(editor, /role="status"/)
  assert.match(editor, /htmlFor=/)
})

test("entry deletion redacts linked traces and export includes current feedback", () => {
  const actions = read("src/app/(app)/journal/[entryId]/actions.ts")
  const accountExport = read("src/app/api/account/export/route.ts")
  assert.match(actions, /clearReflectionDiagnostics\(tx, user.id, entry.id\)/)
  assert.match(accountExport, /prisma\.reflectionSession\.findMany\([\s\S]+?feedback: \{ where: \{ userId: user.id/)
})

test("saved history reflects current feedback and choices and never requests a choice on grounding", () => {
  const dashboard = read("src/app/(app)/dashboard/page.tsx")
  assert.match(dashboard, /entry\.reflectionSession\?\.choice/)
  assert.match(dashboard, /session\?\.feedback/)
  assert.match(dashboard, /isGroundedSession\(entry\.reflectionSession\)/)
  assert.doesNotMatch(dashboard, /dashboard\.gateOpen/)
})
