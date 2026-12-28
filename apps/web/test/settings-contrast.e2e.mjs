// Use the same disposable loopback database and disabled mail as signup.e2e.mjs.
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { createRequire } from "node:module"
import test from "node:test"
import { getContrastRatio } from "@mui/material/styles"

const port = process.env.REFLECTION_TEST_PORT
const skip = !port || process.env.REFLECTION_TEST_BROWSER !== "1"

test("selected voice preferences remain readable on desktop and mobile", { skip }, async t => {
  assert.match(port, /^\d{1,5}$/)
  const baseURL = "http://127.0.0.1:" + port
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch({ channel: "chrome" })
  t.after(() => browser.close())
  for (const mobile of [false, true]) {
    await t.test(mobile ? "mobile touch" : "desktop keyboard", async t => {
      const page = await browser.newPage({
        baseURL, isMobile: mobile, hasTouch: mobile, colorScheme: mobile ? "dark" : "light",
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      })
      t.after(() => page.close())
      const result = await page.request.post("/api/mobile/auth/register", {
        data: { name: "Synthetic Tester", email: randomUUID() + "@example.test", password: randomUUID() },
      })
      assert.equal(result.status(), 200)
      await page.goto("/settings")
      let minimum = Infinity
      for (const name of ["voiceInputDefault", "voiceGender", "voiceStyle", "voiceSpeed"]) {
        const radios = page.locator('input[type=radio][name="' + name + '"]')
        const count = await radios.count()
        assert.ok(count > 1, name)
        const selected = radios.and(page.locator(":checked"))
        const seen = new Set()
        for (let i = 0; i < count; i++) {
          const radio = mobile ? radios.nth(i) : selected
          if (mobile) await radio.locator("+ span").tap()
          else await radio.press("ArrowRight")
          assert.equal(await selected.count(), 1)
          seen.add(await selected.inputValue())
          const pill = selected.locator("+ span")
          const { color, background, focus } = await pill.evaluate(async el => {
            await Promise.all(el.getAnimations().map(animation => animation.finished))
            const style = getComputedStyle(el)
            return { color: style.color, background: style.backgroundColor, focus: style.outlineStyle }
          })
          const ratio = getContrastRatio(color, background)
          minimum = Math.min(minimum, ratio)
          assert.ok(ratio >= 4.5, name + " selected contrast " + ratio.toFixed(2))
          if (!mobile) assert.notEqual(focus, "none")
        }
        assert.equal(seen.size, count, name)
      }
      t.diagnostic("Minimum selected contrast " + minimum.toFixed(2))
    })
  }
})
