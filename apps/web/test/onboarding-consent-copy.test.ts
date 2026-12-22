import test from "node:test"
import { PILOT_CONSENT_VERSION, REQUIRED_PILOT_CONSENTS } from "@inner-avatar/auth/consent"
import { MobileConsentSchema } from "../src/lib/mobile-consent"
import assert from "node:assert/strict"
import { ONBOARDING_CONSENT_ITEMS, readOnboardingConsentRequirementLabel, acceptsCurrentPilotConsent } from "../src/lib/onboarding-consent-copy"

test("a cached web form cannot consent on behalf of a later version", () => {
  const form = new FormData()
  for (const name of REQUIRED_PILOT_CONSENTS) form.set(name, "on")
  assert.equal(acceptsCurrentPilotConsent(form), false)
  form.set("consentVersion", "obsolete")
  assert.equal(acceptsCurrentPilotConsent(form), false)
  form.set("consentVersion", PILOT_CONSENT_VERSION)
  assert.equal(acceptsCurrentPilotConsent(form), true)
  for (const name of REQUIRED_PILOT_CONSENTS) {
    form.delete(name)
    assert.equal(acceptsCurrentPilotConsent(form), false)
    form.set(name, "on")
  }
})

test("onboarding consent copy makes pattern memory clearly optional", () => {
  const patternMemory = ONBOARDING_CONSENT_ITEMS.find(([name]) => name === "pattern_memory")

  assert.ok(patternMemory)
  assert.equal(patternMemory[2], false)
  assert.match(patternMemory[1], /Optionally remember recurring signals/)
  assert.match(patternMemory[1], /turn this off later/)
})

test("onboarding consent requirement labels are explicit", () => {
  assert.equal(readOnboardingConsentRequirementLabel(true), "Required")
  assert.equal(readOnboardingConsentRequirementLabel(false), "Optional")
})

test("mobile requires every current affirmative consent independently of optional pattern memory", () => {
  const requiredConsents = [...REQUIRED_PILOT_CONSENTS]
  const valid = { consentVersion: PILOT_CONSENT_VERSION, requiredConsents }
  assert.equal(MobileConsentSchema.parse(valid).patternMemoryGranted, false)
  assert.equal(MobileConsentSchema.parse({ ...valid, patternMemoryGranted: true }).patternMemoryGranted, true)
  for (const type of requiredConsents) {
    const missing = requiredConsents.filter((key) => key !== type)
    assert.equal(MobileConsentSchema.safeParse({ ...valid, requiredConsents: missing }).success, false)
    assert.equal(MobileConsentSchema.safeParse({ ...valid, requiredConsents: [...missing, missing[0]] }).success, false)
  }
  for (const input of [
    {}, { patternMemoryGranted: true }, { ...valid, consentVersion: "expired" },
    { ...valid, requiredConsents: [...requiredConsents, "pattern_memory"] },
    { ...valid, patternMemoryGranted: "true" },
  ]) assert.equal(MobileConsentSchema.safeParse(input).success, false)
})
