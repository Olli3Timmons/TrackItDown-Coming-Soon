import { test, expect } from "@playwright/test"

const PLAY = /^https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.olliet97\.trackitdown/
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"

test("an Android phone goes from /download straight to Google Play", async ({ request }) => {
  const res = await request.get("/download", { headers: { "user-agent": ANDROID }, maxRedirects: 0 })
  expect(res.status()).toBe(307)
  expect(res.headers().location).toMatch(PLAY)
})

test("a computer gets a QR code and the Google Play badge", async ({ page }) => {
  await page.goto("/download")
  await expect(page.getByRole("img", { name: /QR code/ })).toBeVisible()
  await expect(page.locator("main").getByText("trackitdown.co.uk/download")).toBeVisible()
  await expect(page.locator("main").getByRole("link", { name: "Get it on Google Play" })).toHaveAttribute("href", PLAY)
})

test.describe("an iPhone", () => {
  test.use({ userAgent: IPHONE, viewport: { width: 375, height: 812 } })

  test("is told the app isn't on iPhone yet, and where to go next", async ({ page }) => {
    await page.goto("/download")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("TrackItDown isn’t on iPhone yet")
    await expect(page.locator("main").getByRole("img", { name: /QR code/ })).toBeVisible()
    await expect(page.locator("main").getByText("Coming soon on iPhone")).toHaveCount(0) // the heading says it
    await page.getByRole("link", { name: "Here’s what to do first" }).click()
    await expect(page).toHaveURL("/stolen-car")
  })
})

test("store buttons show what is live: Google Play links, iPhone is coming soon and not a link, no App Store link", async ({ page }) => {
  for (const path of ["/", "/stolen-car", "/prevent-car-theft", "/stolen-vehicle-alerts", "/report-a-sighting", "/check-if-a-car-is-stolen"]) {
    await page.goto(path)
    const main = page.locator("main")
    await expect(main.getByRole("link", { name: "Get it on Google Play" }).first()).toHaveAttribute("href", PLAY)
    const iphone = main.locator(".stores").first().getByText("Coming soon on iPhone")
    await expect(iphone).toBeVisible()
    await expect(main.getByRole("link", { name: /iPhone/ })).toHaveCount(0)
    await expect(page.locator('a[href*="apps.apple.com"]')).toHaveCount(0)
  }
})

test.describe("on a small phone", () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test("Get the app and the menu both fit in the header and work", async ({ page }) => {
    await page.goto("/about")
    const header = page.getByRole("banner")
    await expect(header.getByLabel("Menu")).toBeInViewport({ ratio: 1 })
    await header.getByRole("link", { name: "Get the app" }).first().click()
    await expect(page).toHaveURL("/download")
  })

  test("the open menu closes as soon as the page is scrolled", async ({ page }) => {
    await page.goto("/about")
    const header = page.getByRole("banner")
    const faq = header.getByRole("link", { name: "FAQ" })
    await header.getByLabel("Menu").click()
    await expect(faq).toBeVisible()
    await faq.focus()
    await page.mouse.wheel(0, 60)
    await expect(faq).toBeHidden()
    await expect(header.getByLabel("Menu")).toBeFocused()
    // And it opens again part-way down the page. Pressed by position: click() can scroll to the top first, which closes it
    const button = (await header.getByLabel("Menu").boundingBox())!
    await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2)
    await expect(faq).toBeVisible()
  })
})

test("on a computer the bar gets smaller once scrolled, stays, and grows back only at the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/about")
  const home = page.getByRole("banner").getByRole("link", { name: "TrackItDown home" })
  const links = page.getByRole("banner").getByRole("link", { name: "FAQ" }).first()
  const width = async () => Math.round((await home.boundingBox())!.width)
  const full = await width()
  await page.mouse.wheel(0, 500)
  await expect.poll(width).toBe(48)
  await expect(links).toBeInViewport()
  await page.mouse.wheel(0, -200)
  await page.waitForTimeout(600)
  expect(await width()).toBe(48)
  await page.mouse.wheel(0, -1000)
  await expect.poll(width).toBe(full)
})

test("a wrong address says so, follows the dark switch and leads on", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"))
  const res = await page.goto("/no-such-page")
  expect(res?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We can’t find that page")
  // The site's own dark page colour, whatever the device asks for (the test browser asks for light)
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(15, 15, 15)")
  await page.locator("main").getByRole("link", { name: "What to do if your car is stolen" }).click()
  await expect(page).toHaveURL("/stolen-car")
})

for (const javaScriptEnabled of [true, false]) {
  test.describe(`support form, JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    test.use({ javaScriptEnabled })

    test("keeps the message when it can't be sent", async ({ page }) => {
      await page.goto("/support")
      await page.getByLabel("Your name").fill("Test Person")
      await page.getByLabel("Your email").fill("test@example.com")
      await page.getByLabel("How can we help?").fill("A test message that must not be lost.")
      await page.getByRole("button", { name: "Send message" }).click()
      await expect(page.locator(".contact__error")).toContainText("couldn't send your message")
      await expect(page.getByLabel("How can we help?")).toHaveValue("A test message that must not be lost.")
    })
  })
}

test.describe("the 3D town on the home page", () => {
  test.slow() // drawn without a graphics card here
  const STEPS = ["You report it", "People nearby get an alert", "Sightings reach your map"]
  const MORE = ["Message each other", "Choose your alert area", "Others see a rough location", "Hide your name"]

  test("arrives at the first scroll, and still works after leaving and coming back", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto("/")
    await expect(page.locator(".story canvas")).toHaveCount(0)
    await page.mouse.wheel(0, 400)
    await expect(page.locator(".story.is-3d")).toBeVisible({ timeout: 45_000 })
    await page.getByRole("link", { name: "Why I started TrackItDown" }).click()
    await expect(page).toHaveURL("/about")
    await page.goBack()
    await expect(page.locator(".story.is-3d canvas")).toHaveCount(1, { timeout: 45_000 })
    expect(errors).toEqual([])
  })

  test("gets ready by itself, before the visitor moves", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator(".story.is-3d canvas")).toBeVisible({ timeout: 45_000 })
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(page.locator(".story__still")).toBeHidden()
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 })
  })

  test("works the town's shapes out itself if their file can't be had", async ({ page }) => {
    await page.route("**/town/shapes.bin", (route) => route.abort())
    await page.goto("/")
    await page.mouse.wheel(0, 400)
    await expect(page.locator(".story.is-3d")).toBeVisible({ timeout: 45_000 })
  })

  test("keeps the picture and the words when 3D can't run", async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
    await page.goto("/")
    await page.mouse.wheel(0, 400)
    await expect(page.locator(".story.is-flat .story__still")).toBeVisible({ timeout: 45_000 })
    await expect(page.locator(".story canvas")).toHaveCount(0)
    for (const name of STEPS) await expect(page.getByRole("heading", { name })).toBeVisible()
    await page.locator("#features").scrollIntoViewIfNeeded()
    await expect(page.locator(".walk.is-flat")).toBeVisible({ timeout: 45_000 })
    await expect(page.locator(".walk__art").first()).toBeVisible()
    for (const name of MORE) await expect(page.getByRole("heading", { name })).toBeVisible()
  })

  test("More in the app has a model for each step, that changes as you scroll", async ({ page }) => {
    await page.goto("/")
    await page.locator("#features").scrollIntoViewIfNeeded()
    const model = page.locator(".walk.is-3d canvas")
    for (const [i, says] of [/back window/, /alert area/i, /About 1 km/, /a spotter/].entries()) {
      await page.locator(".walk__part").nth(i).evaluate((part) => { const r = part.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height * 0.6 - innerHeight / 2, behavior: "instant" }) })
      await expect(model).toHaveAttribute("aria-label", says, { timeout: 45_000 })
      await expect(page.getByRole("heading", { name: MORE[i] })).toBeInViewport({ ratio: 1 })
    }
  })

  test("a link to How it works lands on the first step", async ({ page }) => {
    await page.goto("/#how-it-works")
    await expect(page.locator(".story.is-3d")).toBeVisible({ timeout: 45_000 })
    await expect(page.getByRole("heading", { name: STEPS[0] })).toBeInViewport({ ratio: 1 })
  })

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false })

    test("the whole story can be read", async ({ page }) => {
      await page.goto("/")
      await expect(page.locator(".story__still")).toBeVisible()
      for (const name of [...STEPS, ...MORE]) await expect(page.getByRole("heading", { name })).toBeVisible()
    })
  })
})

test("the light and dark switch changes every colour at once", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/about")
  const root = page.locator("html")
  await expect(root).toHaveAttribute("data-theme", "light")
  // Pressed by script, so no hover colour joins in
  const fades = await page.locator(".bar__side > .bar__theme").evaluate(async (button: HTMLElement) => {
    let count = 0
    document.addEventListener("transitionrun", () => count++)
    button.click()
    await new Promise((next) => setTimeout(next, 500))
    return count
  })
  expect(fades).toBe(0)
  await expect(root).toHaveAttribute("data-theme", "dark")
  await expect(root).not.toHaveClass(/is-switching/)
  await page.reload()
  await expect(root).toHaveAttribute("data-theme", "dark")
})
