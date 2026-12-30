import { expect, test } from "@playwright/test"

const preset = "b4xFeBLg4O"
const preview = "/preview/index.html?item=sera-01&layout=block&preset=" + preset

test("Sera editorial preview keeps a draft across media views and saves it locally", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto(preview)
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  const heading = page.getByRole("heading", { name: "Audience analytics" })
  await expect(heading).toBeVisible()
  await expect(heading).toHaveCSS("font-family", /Playfair Display/)
  await expect(page.locator("body")).toHaveCSS("font-family", /Noto Sans/)
  const chart = page.getByRole("group", { name: "Readership by day" })
  await expect(chart.locator("[data-chart-point]")).toHaveCount(14)
  const bounds = await chart.boundingBox()
  const editorial = await page.getByRole("heading", { name: "Top editorial" }).boundingBox()
  expect(bounds!.y + bounds!.height).toBeLessThan(editorial!.y)
  await page.getByLabel("Traffic period").selectOption("7")
  await expect(page.getByText("over 7 days")).toBeVisible()
  await expect(chart.locator("[data-chart-point]")).toHaveCount(7)
  await button("Articles").click()
  const search = page.getByRole("searchbox")
  await search.fill("unknown")
  await expect(page.getByText("No articles found")).toBeVisible()
  await button("Clear search").click()
  await expect(search).toHaveValue("")
  await page.getByRole("button", { name: /The quiet side/ }).click()
  await expect(page.getByRole("combobox", { name: "Status", exact: true })).toHaveValue("Published")
  const title = page.getByRole("textbox", { name: "Title" })
  await title.fill("Green headlands")
  await page.getByLabel("Article body").fill("A field journal.")
  await button("Change cover").click()
  await button("Dunes").click()
  await button("Table").click()
  await expect(button("Dunes")).toHaveAttribute("aria-pressed", "true")
  await button("Frost").click()
  await expect(page.getByRole("complementary")).toContainText("Frost")
  await button("Use as cover").click()
  await expect(title).toHaveValue("Green headlands")
  await expect(page.getByLabel("Article body")).toHaveValue("A field journal.")
  await expect(page.locator("form svg rect")).toHaveAttribute("fill", "#eee7dc")
  await button("Save article").click()
  await expect(page.getByRole("status")).toHaveText("Saved “Green headlands” in this preview.")
  await page.getByRole("button", { name: /Green headlands/ }).click()
  await expect(page.getByLabel("Article body")).toHaveValue("A field journal.")
  await title.fill("Cancel me")
  await button("Cancel").click()
  await expect(page.getByRole("button", { name: /Green headlands/ })).toBeVisible()
  await button("New article").click()
  await title.fill("  ")
  await button("Save article").click()
  await expect(page.getByRole("status")).toHaveText("Enter a title for your article.")
  await title.fill("On the trail")
  await button("Save article").click()
  await expect(page.getByRole("button", { name: /On the trail.*Draft/ })).toBeVisible()
  expect(errors).toEqual([])
})

test("Sera controls and media fit narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 300, height: 720 })
  await page.goto(preview)
  await expect(page.getByRole("heading", { name: "Audience analytics" })).toBeVisible()
  for (const control of ["", "Media", "Table", "Articles", "New article", "Change cover"]) {
    if (control) await page.getByRole("button", { name: control, exact: true }).click()
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(300)
  }
})

test("the Sera page shares its style and block with Create", async ({ page }) => {
  await page.goto("/themes")
  await page.getByRole("link", { name: "Introducing Sera" }).click()
  await expect(page).toHaveURL(/\/sera$/)
  const heading = page.getByRole("heading", { name: "Introducing Sera" })
  await expect(heading).toHaveCSS("font-family", /Playfair Display/)
  const frame = page.frameLocator(".sera-frame")
  await expect(frame.getByRole("heading", { name: "Audience analytics" })).toBeVisible()
  const fits = async () => {
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect.poll(() => frame.locator("#preview").evaluate(node =>
      node.scrollWidth <= node.ownerDocument.documentElement.clientWidth &&
      Math.abs(node.getBoundingClientRect().height - node.ownerDocument.documentElement.clientHeight) < 2,
    )).toBe(true)
  }
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await fits()
  }
  await frame.getByRole("button", { name: "Media" }).click()
  await fits()
  await page.getByRole("button", { name: "Toggle theme" }).click()
  await expect(frame.locator("html")).toHaveClass(/dark/)
  await expect(frame.getByRole("button", { name: "Dunes" })).toBeVisible()
  await expect(page.getByRole("link", { name: "View block source" })).toHaveAttribute("href", "/blocks/dashboard#sera-01")
  await page.getByRole("link", { name: "Open in Create" }).click()
  await expect(page.locator(".create-command-code code")).toContainText("init --preset " + preset)
  await expect(page.locator(".create-command-code code")).toContainText("blocks add sera-01")
  await expect(page.frameLocator(".create-preview-stage iframe").locator("#preview")).toHaveAttribute("data-ready", "sera-01")
})
