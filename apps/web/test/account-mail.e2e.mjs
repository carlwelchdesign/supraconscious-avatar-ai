// Same disposable loopback setup as signup.e2e.mjs, with mail disabled.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import test from "node:test"

const port = process.env.REFLECTION_TEST_PORT
const skip = !port || process.env.REFLECTION_TEST_BROWSER !== "1"

test("disabled mail never promises a link for any account", { skip }, async t => {
  assert.match(port, /^\d{1,5}$/)
  const baseURL = "http://127.0.0.1:" + port
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch({ channel: "chrome" })
  t.after(() => browser.close())
  const page = await browser.newPage({ baseURL })
  const email = randomUUID() + "@example.test"
  const created = await page.request.post("/api/mobile/auth/register", {
    data: { name: "Synthetic Tester", email, password: randomUUID() },
  })
  assert.equal(created.status(), 200)
  await page.context().clearCookies()
  for (const path of ["/verify-email", "/forgot-password"]) {
    await t.test(path, async () => {
      for (const recipient of [email, randomUUID() + "@example.test"]) {
        await page.goto(path)
        await page.locator("input[name=email]").fill(recipient)
        await page.locator("form button[type=submit]").click()
        await page.getByText("Email delivery is temporarily unavailable.", { exact: false }).waitFor({ timeout: 4000 })
        assert.doesNotMatch(await page.locator("main").innerText(), /receive a .*link shortly/)
      }
    })
  }
})
