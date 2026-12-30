import { expect, test } from "@playwright/test"

test("search loads once, ranks exact examples first and supports keyboard navigation", async ({ page }) => {
  let requests = 0
  page.on("request", request => {
    if (request.url().endsWith("/api/search.json")) requests++
  })
  await page.goto("/docs/installation")
  const trigger = page.locator(".header-search-button")
  const input = page.locator("#site-search-input")
  const dialog = page.getByRole("dialog", { name: "Search documentation..." })
  const results = dialog.getByRole("link")
  expect(requests).toBe(0)
  await page.keyboard.press("Control+k")
  await expect(input).toBeFocused()
  await expect(results).toHaveCount(10)
  await input.fill("button-group-example")
  await expect(results).toHaveCount(1)
  await expect(results.first()).toHaveAttribute("href", "/docs/components/fict/button-group#example-button-group-example")
  await input.fill("input")
  await expect(results).toHaveCount(1)
  await input.fill("button group")
  await input.press("ArrowDown")
  await expect(results.first()).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(input).toBeFocused()
  await input.fill("zzzz_missing_entry")
  await expect(dialog.getByRole("status")).toHaveText("No results found.")
  await input.press("Escape")
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.click()
  await expect(input).toHaveValue("")
  await input.fill("chart area default")
  await input.press("Enter")
  await expect(page).toHaveURL(/\/charts\/area#chart-area-default$/)
  await expect(page.locator("#chart-area-default")).toBeInViewport()
  expect(requests).toBe(1)
})

test("search retries a failed download, preserves queries and fits narrow viewports", async ({ page }) => {
  let first = true
  await page.route("**/api/search.json", route => {
    if (!first) return route.continue()
    first = false
    return route.fulfill({ status: 503 })
  })
  await page.setViewportSize({ width: 320, height: 560 })
  await page.goto("/")
  await page.locator(".header-search-button").click()
  const input = page.locator("#site-search-input")
  await input.fill("login-01")
  await page.getByRole("button", { name: "Retry search" }).click()
  await expect(input).toBeFocused()
  const result = page.locator(".site-search-result")
  await expect(result).toHaveAttribute("href", "/blocks/authentication#login-01")
  await input.fill("ch")
  await expect(result).toHaveCount(12)
  for (const width of [320, 375, 768, 861, 1024, 1280]) {
    await page.setViewportSize({ width, height: 560 })
    expect(await page.locator(".site-search-dialog").evaluate(node => {
      const box = node.getBoundingClientRect()
      return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
        node.scrollWidth <= node.clientWidth && document.documentElement.scrollWidth <= innerWidth
    })).toBe(true)
  }
  await input.fill("login 01")
  await result.click()
  await expect(page).toHaveURL(/\/blocks\/authentication#login-01$/)
  await expect(page.locator("#login-01")).toBeInViewport()
})

test("unrelated routes keep catalog entries out of resumable page snapshots", async ({ request }) => {
  for (const url of ["/docs/installation", "/create", "/typeset", "/charts/area", "/examples/tasks"]) {
    const response = await request.get(url)
    expect(response.ok()).toBe(true)
    const html = await response.text()
    expect(html).not.toContain("button-group-example")
    expect(html).not.toContain("dashboard-01")
  }
})

test("the Node search endpoint and Pages catalog serve the same example targets", async ({ request }) => {
  const entries = await (await request.get("/api/search.json")).json()
  const targets = (kind: string) => entries.filter((entry: { kind: string }) => entry.kind === kind)
  expect(targets("Block")).toHaveLength(95)
  expect(targets("Chart").filter((item: { href: string }) => item.href.includes("#"))).toHaveLength(70)
  const [hit] = await (await request.get("/api/search?query=button%20group%20example")).json()
  expect(hit.url).toBe("/docs/components/fict/button-group#example-button-group-example")
  expect(entries.some((item: { href: string }) => item.href === hit.url)).toBe(true)
  expect((await request.get("/api/search?query=" + "a".repeat(257))).status()).toBe(400)
})
