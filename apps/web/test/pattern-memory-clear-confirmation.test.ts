import test from "node:test"
import assert from "node:assert/strict"
import { readPatternMemoryClearButtonLabel, readPatternMemoryClearHelperText } from "../src/lib/pattern-memory-clear-confirmation"

test("pattern memory clear confirmation starts unarmed", () => {
  assert.equal(readPatternMemoryClearButtonLabel(false), "Clear remembered signals")
  assert.match(readPatternMemoryClearHelperText(false), /journal entries will stay saved/)
})

test("pattern memory clear confirmation explains future-use impact before submit", () => {
  assert.equal(readPatternMemoryClearButtonLabel(true), "Confirm clear")
  assert.match(readPatternMemoryClearHelperText(true), /preference stays the same/)
  assert.doesNotMatch(readPatternMemoryClearHelperText(true), /turns pattern memory off/)
})
