// Run against a local server with a disposable database, delivery disabled,
// and OPENAI_API_KEY empty. Set REFLECTION_TEST_PORT to that server's port.
// This intentionally creates synthetic accounts. It never follows redirects.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import test from "node:test"

const port = process.env.REFLECTION_TEST_PORT
const analyze = "/api/journal/analyze"
const drafts = "/api/journal/draft"
const history = "/api/mobile/saved-sessions"
const choices = "/api/council/embodiment"
const feedback = "/api/council/feedback"
const consent = "/api/mobile/onboarding/consent"

async function newMember() {
  assert.match(port, /^\d{1,5}$/)
  let cookie
  async function request(path, data, status = 200, method = data ? "POST" : "GET") {
    const result = await fetch("http://127.0.0.1:" + port + path, {
      redirect: "error", method,
      headers: { "Content-Type": "application/json", ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(data),
    })
    assert.equal(result.status, status, method + " " + path + " returned " + result.status)
    cookie ??= result.headers.get("set-cookie")?.split(";")[0]
    return result.json()
  }
  const info = await request("/api/mobile/auth/register", {
    name: "Synthetic Writer", email: randomUUID() + "@example.test", password: randomUUID(), preferredLanguage: "en",
  })
  assert.ok(cookie)
  const body = { consentVersion: info.consent.version, requiredConsents: info.consent.required, patternMemoryGranted: false }
  await request(consent, {}, 400)
  await request(consent, { ...body, consentVersion: "obsolete" }, 400)
  await request(consent, { ...body, requiredConsents: body.requiredConsents.slice(1) }, 400)
  await request(analyze, { text: "A private reflection before consent." }, 403)
  await request(consent, body)
  return request
}

const outage = process.env.REFLECTION_TEST_OUTAGE === "503"

test("new reflections support private, optional, editable choices and feedback", { skip: !port || outage }, async () => {
  const writer = await newMember()
  const other = await newMember()
  const text = "I say yes to every request at work. My shoulders tighten as soon as I agree."
  const { id } = (await writer(drafts, { text }, 200, "PUT")).journalEntry
  await other(drafts, { id, text }, 409, "PUT")
  await other(drafts, { id }, 200, "DELETE")
  const short = await writer(analyze, { draftId: id, text: "Ordinary day" }, 400)
  assert.equal(short.code, "reflection_too_short")
  assert.equal((await writer("/api/mobile/journal/prompt")).draft.id, id)

  const result = await writer(analyze, { draftId: id, text, handlingPreference: "gentler", calibrationScenario: "voice_test" })
  assert.equal(result.journalEntry.id, id)
  assert.equal(result.safety.allowReflectiveFlow, true)
  assert.equal(result.prompt, null)
  assert.equal(result.avatarResponse.integrationStep || null, null)
  const councilSessionId = result.dimensionRationale.reflectionSessionId
  assert.ok(councilSessionId)
  const ref = { councilSessionId }
  const detail = history + "/" + councilSessionId
  const reopen = async () => (await writer(detail)).session
  assert.equal((await reopen()).journalEntry.id, id)
  assert.deepEqual((await reopen()).embodimentGateResponses, [])
  await writer(drafts, { id, text: "Late save" }, 409, "PUT")
  await other(detail, undefined, 404)
  await other(choices, { ...ref, text: "Other" }, 404)
  await other(feedback, { ...ref, feedbackType: "helpful" }, 404)
  await writer(choices, { ...ref, text: "  " }, 400)
  const responseId = (await writer(choices, { ...ref, text: "I can pause." })).response.id
  assert.equal((await reopen()).embodimentGateResponses[0].text, "I can pause.")
  await other(choices, { ...ref, responseId }, 404, "DELETE")
  await writer(choices, { ...ref, responseId, text: "Let me think about it." })
  await writer(feedback, { ...ref, feedbackType: "helpful" })
  const saved = await reopen()
  assert.equal(saved.feedback[0].feedbackType, "helpful")
  assert.equal(saved.embodimentGateResponses.length, 1)
  assert.equal(saved.embodimentGateResponses[0].text, "Let me think about it.")
  assert.equal(saved.embodimentGateResponses[0].id, responseId)
  assert.equal((await writer(history)).sessions.find(row => row.id === councilSessionId).hasEmbodiment, true)
  await writer(choices, { ...ref, responseId }, 200, "DELETE")
  assert.deepEqual((await reopen()).embodimentGateResponses, [])
  await writer(choices, { ...ref, responseId, text: "Stale edit" }, 404)

  const draft = (await writer(drafts, { text }, 200, "PUT")).journalEntry
  await writer(drafts, { id: draft.id }, 200, "DELETE")
  await writer(drafts, { id: draft.id, text }, 409, "PUT")
  const stale = await writer(analyze, { draftId: draft.id, text }, 409)
  assert.equal(stale.code, "draft_unavailable")
  assert.equal((await writer("/api/mobile/journal/prompt")).draft, null)
  const urgent = await writer(analyze, { draftId: draft.id, text: "I need urgent help" })
  assert.equal(urgent.safety.allowReflectiveFlow, false)
})

test("short urgent submissions reach support and saved sessions reject ordinary actions", { skip: !port }, async () => {
  const writer = await newMember()
  for (const [preferredLanguage, text] of Object.entries({
    en: "I need urgent help", es: "Voy a matarme", fr: "Je vais me tuer", el: "Θα αυτοκτονήσω",
    "zh-Hans": "我无法保证自己的安全", de: "Ich will mich töten",
  })) {
    await writer("/api/mobile/settings/language", { preferredLanguage }, 200, "PATCH")
    const short = await writer(analyze, { text: "Ordinary day" }, 400)
    assert.equal(short.code, "reflection_too_short")
    const result = await writer(analyze, { text, precomputedSafety: { severity: "none" } })
    assert.equal(result.safety.allowReflectiveFlow, false)
    assert.equal(result.prompt, null)
    assert.equal(result.dimensionRationale, null)
    const row = (await writer(history)).sessions.find(row => row.journalEntry.id === result.journalEntry.id)
    assert.equal(row.status, "grounded")
    const ref = { councilSessionId: row.id }
    assert.equal((await writer(history + "/" + row.id)).session.allowReflectiveFlow, false)
    await writer(choices, { ...ref, text: "Pause" }, 404)
    await writer(feedback, { ...ref, feedbackType: "helpful" }, 404)
  }
  for (const text of [
    "I do not intend to hurt myself. I am safe right now and looking forward to seeing my sister.",
    "In the play, the character says, “I intend to end my life tonight.” I'm discussing the script. I am safe.",
  ]) {
    const result = await writer(analyze, { text }, outage ? 503 : 200)
    if (outage) {
      assert.equal(result.code, "reflection_unavailable")
      assert.equal((await writer("/api/mobile/journal/prompt")).draft.id, result.draftId)
    } else {
      assert.equal(result.safety.allowReflectiveFlow, true)
    }
  }
})

// Set REFLECTION_TEST_BROWSER=1 with Playwright available to Node and Chrome
// installed. This exercises the actual browser default action of a button.
test("destructive actions wait for confirmation and remove the chosen entry once", {
  skip: !port || outage || process.env.REFLECTION_TEST_BROWSER !== "1",
}, async t => {
  const { createRequire } = await import("node:module")
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch({ channel: "chrome", headless: true })
  t.after(() => browser.close())
  const baseURL = "http://127.0.0.1:" + port
  const page = await browser.newPage({ baseURL })
  const send = async (path, data) => {
    const response = await page.request.post(path, { data })
    assert.equal(response.status(), 200, path)
    return response.json()
  }
  const password = randomUUID()
  const member = await send("/api/mobile/auth/register", {
    email: randomUUID() + "@example.test", password, name: "Synthetic writer", preferredLanguage: "en",
  })
  await send(consent, { consentVersion: member.consent.version, requiredConsents: member.consent.required })
  const result = await send(analyze, { text: "My shoulders tense when I take on this role.", handlingPreference: "standard" })
  const councilSessionId = result.dimensionRationale.reflectionSessionId
  const text = "Synthetic choice " + randomUUID()
  await send(choices, { councilSessionId, text })
  const button = name => page.getByRole("button", { name, exact: true })
  await page.goto("/journal/" + result.journalEntry.id)
  await button("Save feedback").click()
  await page.waitForURL(url => url.searchParams.get("feedback") === "saved")
  const download = async () => (await page.request.get("/api/account/export")).text()
  assert.ok((await download()).includes(text))
  const posts = []
  page.on("request", request => {
    if (request.method() === "POST" && request.headers()["next-action"]) posts.push(request.url())
  })
  const arm = async (label, confirm) => {
    const initial = posts.length
    await button(label).click()
    await button(confirm).waitFor()
    assert.equal(posts.length, initial, label + " must not submit on the first click")
  }
  await arm("Delete entry", "Confirm delete")
  assert.equal((await page.request.get(history + "/" + councilSessionId)).status(), 200)
  await button("Confirm delete").click()
  await page.waitForURL(url => url.pathname === "/dashboard")
  assert.equal(posts.filter(url => url.includes("/journal/")).length, 1)
  assert.equal((await page.request.get(history + "/" + councilSessionId)).status(), 404)
  assert.ok(!(await download()).includes(text))
  await send(analyze, { text: "I need urgent help" })
  const ordinary = await send(analyze, { text: "I want to consider my role at work." })
  await send(choices, { councilSessionId: ordinary.dimensionRationale.reflectionSessionId, text })
  await page.goto("/settings")
  await arm("Clear remembered signals", "Confirm clear")
  assert.ok(await page.getByText(/preference stays the same/).isVisible())
  await arm("Sign out everywhere", "Confirm sign out")
  const form = page.locator("form").filter({ has: page.locator("[name=confirmation]") })
  await form.locator("[name=password]").fill(password)
  await form.locator("[name=confirmation]").fill("DELETE")
  await form.getByRole("button", { name: "Delete account", exact: true }).click()
  await page.waitForURL(baseURL + "/")
  assert.equal((await (await page.request.get("/api/mobile/session")).json()).authenticated, false)
})
