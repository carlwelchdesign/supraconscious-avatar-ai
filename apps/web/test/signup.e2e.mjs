// Disposable loopback DB only. Disable OAuth and external mail. To exercise
// slow delivery, preload the server with test/slow-mail.cjs and dummy mail env.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import test from "node:test"

const port = process.env.REFLECTION_TEST_PORT
const skip = !port || process.env.REFLECTION_TEST_BROWSER !== "1"

test("public authentication", { skip }, async t => {
  assert.match(port, /^\d{1,5}$/)
  const baseURL = "http://127.0.0.1:" + port
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch({ channel: "chrome" })
  t.after(() => browser.close())

  await t.test("missing providers have no buttons or broken start links", async () => {
    const page = await browser.newPage({ baseURL })
    for (const path of ["/register", "/login"]) {
      await page.goto(path)
      await page.locator("input[name=password]").waitFor()
      assert.equal(await page.locator('a[href^="/api/auth/oauth/"]').count(), 0)
      assert.equal(await page.getByText("Password", { exact: true }).count(), 1)
    }
    for (const provider of ["google", "apple"]) {
      const response = await page.request.get("/api/auth/oauth/" + provider + "/start", { maxRedirects: 0 })
      assert.equal(response.status(), 307)
      assert.equal(new URL(response.headers().location, baseURL).pathname, "/login")
    }
    await page.close()
  })

  for (const mobile of [false, true]) {
    await t.test((mobile ? "mobile tap" : "desktop click") + " reaches consent in one POST", async t => {
      const page = await browser.newPage({
        baseURL, isMobile: mobile, hasTouch: mobile,
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      })
      t.after(() => page.close())
      let posts = 0
      page.on("request", req => {
        if (req.method() === "POST" && new URL(req.url()).pathname === "/register") posts++
      })
      const email = randomUUID() + "@example.test"
      await page.goto("/register", { waitUntil: "commit" })
      await page.locator("input[name=name]").fill("Synthetic Tester")
      await page.locator("input[name=email]").fill(email)
      await page.locator("input[name=password]").fill(randomUUID())
      const submit = page.locator("form button[type=submit]")
      const start = Date.now()
      if (mobile) await submit.tap()
      else await submit.click()
      await page.waitForURL("**/onboarding", { timeout: 6000, waitUntil: "commit" })
      await page.getByRole("checkbox").first().waitFor()
      const session = await page.evaluate(async () => (await fetch("/api/mobile/session")).json())
      assert.equal(session.authenticated, true)
      assert.equal(session.user.email, email)
      assert.equal(session.status, "onboarding_required")
      assert.equal(posts, 1)
      t.diagnostic("Verified session after " + (Date.now() - start) + " ms")
    })
  }
})
