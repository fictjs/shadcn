import { test, expect } from "@playwright/test"

test("the home preview fits the page at phone and tablet widths", async ({ page }) => {
  await page.goto("/")
  for (const width of [320, 375, 640, 768, 820, 860]) {
    await page.setViewportSize({ width, height: 720 })
    const card = page.locator(".home-mobile-preview-card")
    await expect(card).toBeVisible()
    const bounds = await card.boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
  }
})
