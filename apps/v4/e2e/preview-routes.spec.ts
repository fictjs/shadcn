import { expect, test } from "@playwright/test"

test("standalone preview routes load the chosen Fict source without the site shell", async ({ page, request }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto("/examples/fict/button-group-example/?item=other&layout=block")
  const root = page.locator("#preview")
  await expect(root).toHaveAttribute("data-ready", "button-group-example")
  await expect(root).toHaveAttribute("data-layout", "demo")
  const input = page.getByRole("textbox", { name: "Message draft" })
  await input.scrollIntoViewIfNeeded()
  await input.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
  await input.focus()
  await input.press("Tab")
  await expect(page.getByRole("button", { name: "Voice mode" })).toBeFocused()
  await expect(page.getByRole("tooltip")).toHaveText("Voice Mode")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("tooltip")).toHaveCount(0)
  await page.goto("/preview/fict/tables/users-table?rtl=true")
  await expect(root).toHaveAttribute("data-ready", "tables/users-table")
  await expect(root).toHaveAttribute("data-layout", "block")
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  await page.goto("/view/fict/chart-line-interactive")
  await expect(root).toHaveAttribute("data-ready", "chart-line-interactive")
  await expect(root).toHaveAttribute("data-layout", "chart")
  await page.goto("/preview/typeset/notes?item=docs&body=inter")
  await expect(page.locator("#specimen")).toHaveClass("typeset typeset-notes")
  await expect(page.locator("#specimen")).toHaveCSS("font-family", /Inter Variable/)
  expect(errors).toEqual([])
  for (const url of ["/preview/fict/no-such-item", "/preview/typeset/x", "/view/fict-unknown/button", "/examples/fict/constructor"]) {
    expect((await request.get(url)).status(), url).toBe(404)
  }
})

test("standalone view routes select all shipped styles", async ({ page, request }) => {
  const { presets } = await (await request.get("/r/config.json")).json()
  const classes = new Set()
  for (const { name } of presets) {
    await page.goto("/view/fict-" + name + "/button?item=input")
    const root = page.locator("#preview")
    await expect(root).toHaveAttribute("data-ready", "button")
    await expect(root).toHaveAttribute("data-preset", name)
    const button = page.locator('[data-slot="button"]').first()
    await expect(button).toBeVisible()
    classes.add(await button.getAttribute("class"))
  }
  expect(classes.size).toBeGreaterThan(1)
})

test("galleries fit a 320px viewport while keeping desktop spacing", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  for (const name of ["card-example", "combobox-example", "calendar-example"]) {
    await page.goto("/examples/fict/" + name + "?preset=nova")
    await expect(page.locator("#preview")).toHaveAttribute("data-ready", name)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(320)
  }
  const card = page.locator('[data-slot="example-content"]').first()
  await expect(card).toHaveCSS("padding-left", "12px")
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(card).toHaveCSS("padding-left", "48px")
})

test("small previews preserve tab navigation, RTL actions and usable code inputs", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const visit = async (name: string) => {
    await page.goto("/examples/fict/" + name + "?preset=nova")
    await expect(page.locator("#preview")).toHaveAttribute("data-ready", name)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(320)
  }

  await visit("tabs-demo")
  await page.getByRole("tab", { name: "Overview" }).press("ArrowRight")
  await expect(page.getByRole("tab", { name: "Analytics" })).toBeFocused()
  await expect(page.getByRole("tabpanel")).toContainText("Page views")

  await visit("button-group-rtl")
  const language = page.getByLabel("Preview language")
  await expect(page.getByRole("button", { name: "أرشفة" })).toHaveCSS("direction", "rtl")
  await language.selectOption("en")
  await expect(page.getByRole("button", { name: "Archive" })).toHaveCSS("direction", "ltr")
  await page.getByRole("button", { name: "More Options" }).press("Enter")
  await expect(page.getByRole("menuitem", { name: "Mark as Read" })).toBeVisible()
  await page.keyboard.press("Escape")

  await visit("input-otp-example")
  await page.locator('label[for="with-separator"]').click()
  const first = page.locator("#with-separator")
  await expect(first).toBeFocused()
  const slots = page.locator('[data-slot="input-otp"]').filter({ has: first }).locator("[data-otp-index]")
  await expect(slots).toHaveCount(6)
  expect(await slots.evaluateAll(inputs => inputs.every(input => {
    const rect = input.getBoundingClientRect()
    return rect.width >= 24 && rect.height >= 24 && rect.left >= 0 && rect.right <= window.innerWidth
  }))).toBe(true)
  await page.keyboard.type("123456")
  await expect(slots.last()).toHaveValue("6")
})

test("dashboard tables scroll inside the report panel at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto("/view/fict-nova/dashboard-01")
  await expect(page.locator("#preview")).toHaveAttribute("data-ready", "dashboard-01")
  await page.evaluate(() => document.fonts.ready)
  const scroller = page.locator('[data-slot="table-container"]').filter({
    has: page.getByRole("table", { name: "Sections" }),
  })
  await expect(scroller).toBeVisible()
  expect(await scroller.evaluate(element => {
    element.scrollLeft = element.scrollWidth
    return element.scrollLeft > 0 && document.documentElement.scrollWidth <= window.innerWidth
  })).toBe(true)
})

test("the Tasks block keeps its filters and pagination accessible on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto("/view/fict-nova/tasks-01")
  await expect(page.locator("#preview")).toHaveAttribute("data-ready", "tasks-01")
  const filter = page.getByRole("searchbox", { name: "Filter tasks" })
  await filter.fill("quantifying the open-source")
  await expect(page.locator("tbody tr")).toHaveCount(1)
  await expect(page.locator("tbody")).toContainText("TASK-8782")
  await page.getByRole("button", { name: "Reset", exact: true }).click()
  await page.getByRole("button", { name: "Last page" }).click()
  await expect(page.getByText("Page 4 of 4")).toBeVisible()
  await expect(page.locator("tbody tr")).toHaveCount(25)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test("the Playground restores shared controls without sharing drafts or unrelated query state", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto("/preview/fict/playground-01?ref=private")
  await page.getByLabel("Prompt", { exact: true }).fill("Private example text")
  await page.getByRole("combobox", { name: "Model" }).selectOption("text-curie-001")
  await page.getByRole("slider", { name: "Top P" }).press("Home")
  await page.getByRole("button", { name: "Share", exact: true }).click()
  const link = new URL(await page.getByLabel("Link", { exact: true }).inputValue())
  expect(link.search).toBe("")
  expect(decodeURIComponent(link.href)).not.toMatch(/private|example text/i)
  await page.goto("/preview/fict/button")
  await page.goto(link.href)
  await expect(page.getByRole("combobox", { name: "Model" })).toHaveValue("text-curie-001")
  await expect(page.getByRole("slider", { name: "Top P" })).toHaveAttribute("aria-valuenow", "0")
  await expect(page.getByLabel("Prompt", { exact: true })).toHaveValue("")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test("featured examples preview the exact block named in the install command and guide", async ({ page, request }) => {
  for (const name of ["dashboard", "tasks", "playground", "authentication", "rtl"]) {
    const query = "?item=" + name + "&preset=lyra"
    const target = name + "-01"
    await page.goto("/examples/" + name)
    const link = page.getByRole("link", { name: /^Open .+ in Create$/ })
    await expect(link).toHaveAttribute("href", "/create?kind=example&item=" + name)
    await link.focus()
    await link.press("Enter")
    await expect(page.frameLocator(".create-preview-stage iframe").locator("#preview")).toHaveAttribute("data-ready", target)
    await page.goto("/create" + query)
    await expect(page.frameLocator(".create-preview-stage iframe").locator("#preview")).toHaveAttribute("data-ready", target)
    await expect(page.locator(".create-command-code")).toContainText("blocks add " + target)
    expect(await (await request.get("/init/md" + query)).text()).toContain("fictcn blocks add " + target)
    await page.goto("/examples/fict/" + name)
    await expect(page.locator("#preview")).toHaveAttribute("data-ready", target)
  }
})

test("the RTL gallery switches languages without losing state or overflowing narrow layouts", async ({ page }) => {
  await page.goto("/view/fict-nova/rtl-01")
  await expect(page.locator("#preview")).toHaveAttribute("data-ready", "rtl-01")
  const gallery = page.locator('[data-slot="rtl-components"]')
  await expect(gallery.locator("[data-example]")).toHaveCount(16)
  await gallery.getByRole("button", { name: "أرشفة", exact: true }).click()
  const result = gallery.locator('[data-example="button-group-demo"] output')
  for (const width of [320, 375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 760 })
    for (const [language, label] of [["he", "ארכיון"], ["ar", "أرشفة"]]) {
      await gallery.getByLabel("Preview language").selectOption(language)
      await expect(result).toHaveText(label)
      await expect(gallery).toHaveAttribute("lang", language)
      await expect(gallery).toHaveCSS("direction", "rtl")
      await expect(gallery.locator('[data-example="notion-prompt-form"]')).toBeVisible({ visible: width !== 1024 })
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      expect(await gallery.locator("button, input, select, textarea").evaluateAll(elements => elements.every(element => {
        const rect = element.getBoundingClientRect()
        return !rect.width || (rect.left >= -1 && rect.right <= window.innerWidth + 1)
      })), language + " at " + width).toBe(true)
    }
  }
})

test("navigation menus stay visible in short frames from mobile to desktop", async ({ page }) => {
  for (const [name, height] of [["navigation-menu-demo", 384], ["navigation-menu-rtl", 448]] as const) {
    await page.goto("/examples/fict/" + name)
    await expect(page.locator("#preview")).toHaveAttribute("data-ready", name)
    const triggers = page.locator("[data-slot=navigation-menu-trigger]")
    const panel = page.locator("[data-slot=navigation-menu-viewport]")
    for (const width of [320, 638, 720, 1280]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready)
      for (const index of [0, 1, 2]) {
        await triggers.nth(index).press("Enter")
        await expect(panel).toBeInViewport({ ratio: 0.99 })
        expect(await panel.evaluate(element => element.clientWidth)).toBeGreaterThan(180)
        const last = panel.getByRole("link").last()
        if (width >= 638) await expect(last).toBeInViewport({ ratio: 0.98 })
        await last.focus()
        await expect(last).toBeInViewport({ ratio: 0.98 })
        await page.keyboard.press("Escape")
        await expect(triggers.nth(index)).toBeFocused()
        await expect(panel).toBeHidden()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  }
})
