// Run against a disposable loopback database with mail and model calls disabled.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import test from "node:test"
import { getContrastRatio } from "@mui/material/styles"

const port = process.env.REFLECTION_TEST_PORT
const skip = !port || process.env.REFLECTION_TEST_BROWSER !== "1"

test("public and member pages keep readable text and fit the viewport", { skip }, async t => {
  assert.match(port, /^\d{1,5}$/)
  const require = createRequire(import.meta.url)
  const browser = await require("playwright").chromium.launch({ channel: "chrome" })
  t.after(() => browser.close())

  for (const mobile of [false, true]) {
    await t.test(mobile ? "mobile" : "desktop", async t => {
      const page = await browser.newPage({
        baseURL: "http://127.0.0.1:" + port, isMobile: mobile, hasTouch: mobile,
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        reducedMotion: "reduce",
      })
      t.after(() => page.close())
      const failures = []
      async function scan(path) {
        await page.goto(path)
        assert.equal(new URL(page.url()).pathname, path)
        await page.evaluate(() => document.fonts.ready)
        await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
        // Isolate the Guide labels from the decorative gradient axe cannot resolve.
        if (path === "/guide") {
          if (mobile) {
            await page.setViewportSize({ width: 320, height: 720 })
            const fits = await page.locator("main h2").evaluateAll(headings =>
              headings.length > 0 && headings.every(el => el.scrollWidth <= el.clientWidth + 1))
            assert.ok(fits, "Guide headings fit on narrow screens")
            await page.setViewportSize({ width: 390, height: 844 })
          }
          await page.addStyleTag({ content: ".member-app, .member-app * {background-image:none!important} .member-app::before {display:none!important}" })
        }
        const issues = await page.evaluate(async () => {
          const result = await window.axe.run({ runOnly: ["color-contrast"] })
          return result.violations.flatMap(v => v.nodes.map(n => n.target.join(" ")))
        })
        for (const target of issues) failures.push(path + " contrast " + target)
      }

      // axe can leave layered backgrounds unresolved. Check opaque card surfaces directly.
      async function checkPair(label, text, surface) {
        const ink = await text.evaluate(el => getComputedStyle(el).color)
        const fill = await surface.evaluate(el => getComputedStyle(el).backgroundColor)
        assert.match(fill, /^rgb\(/)
        assert.match(ink, /^rgb\(/)
        const ratio = getContrastRatio(ink, fill)
        t.diagnostic(label + " " + ratio.toFixed(2))
        if (ratio < 4.5) failures.push(label + " ratio " + ratio)
      }

      await scan("/")
      await checkPair("copyright", page.locator("footer span").last(), page.locator("footer"))
      if (mobile) {
        await page.locator("details summary").first().tap()
        const current = page.locator('details[open] a[aria-current="true"]')
        await checkPair("selected language", current, current)
      }
      await scan("/pricing")
      const plans = page.locator("section").filter({ has: page.locator("ul") })
      assert.ok(await plans.count() >= 3)
      for (const plan of await plans.all()) {
        await checkPair("plan price", plan.locator(".font-display").first(), plan)
      }
      for (const path of ["/reflection-demo", "/privacy", "/terms", "/safety", "/login", "/register", "/forgot-password", "/verify-email"]) {
        await scan(path)
      }

      const email = randomUUID() + "@example.test"
      const result = await page.request.post("/api/mobile/auth/register", {
        data: { name: "Synthetic Tester", email, password: randomUUID(), preferredLanguage: "en" },
      })
      assert.equal(result.status(), 200)
      await scan("/onboarding")
      const { consent } = await result.json()
      const status = await page.evaluate(async consent => {
        const response = await fetch("/api/mobile/onboarding/consent", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ consentVersion: consent.version, requiredConsents: consent.required }),
        })
        return response.status
      }, consent)
      assert.equal(status, 200)
      for (const path of ["/dashboard", "/guide", "/patterns", "/journal"]) await scan(path)
      assert.equal(await page.getByText("Founder calibration", { exact: true }).count(), 0)
      assert.equal(await page.locator("textarea").first().inputValue(), "")
      await page.locator("textarea").first().fill("I noticed a quiet moment today.")
      const submit = page.locator("button:enabled").filter({ hasText: /reflect|analyze/i }).first()
      await checkPair("journal action", submit, submit)
      await submit.click()
      const detail = page.locator('a[href^="/journal/"]').first()
      await detail.waitFor({ timeout: 10000 })
      await scan(new URL(await detail.getAttribute("href"), page.url()).pathname)
      const feedback = page.locator('button[aria-pressed]').last()
      await feedback.click()
      assert.equal(await feedback.getAttribute("aria-pressed"), "true")
      await checkPair("selected feedback", feedback, feedback)
      await scan("/settings")
      const clipped = await page.getByText(email, { exact: true }).evaluate(el => {
        for (let node = el; node; node = node.parentElement) {
          if (node.clientWidth && node.scrollWidth > node.clientWidth + 1) return true
        }
        return false
      })
      if (clipped) failures.push("account email overflows")
      assert.deepEqual(failures, [])
    })
  }
})
