import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"

const { homeCards } = JSON.parse(readFileSync(new URL("../../../test/fixtures/react-registry.json", import.meta.url), "utf8"))

test("the cards gallery keeps every home example available across breakpoints", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("navigation", { name: "Home examples navigation" }).getByRole("link", { name: "Cards" }).click()
  await expect(page).toHaveURL(/\/examples\/cards$/)
  await expect(page.getByRole("link", { name: "Cards", exact: true })).toHaveAttribute("aria-current", "page")
  const frame = page.frameLocator(".home-cards-frame")
  const grid = frame.locator('[data-slot="demo"]')
  await expect(frame.locator("#preview")).toHaveAttribute("data-ready", "home-cards")
  const cards = grid.locator("[data-preview]")
  expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-preview")).sort())).toEqual(homeCards)
  const input = frame.getByRole("textbox", { name: "Name", exact: true })
  await input.fill("River")
  await page.getByRole("button", { name: "Toggle theme" }).click()
  await expect(frame.locator("html")).toHaveClass(/\bdark\b/)
  await page.locator('[data-select-trigger][aria-label="Theme selector"]').click()
  await page.locator('[data-select-option-value="blue"]').click()
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "blue")
  await expect(input).toHaveValue("River")

  for (const [width, columns] of [[320, 1], [768, 2], [1024, 3], [1440, 4], [1920, 5], [2300, 5]]) {
    await page.setViewportSize({ width, height: 760 })
    await expect(grid).toHaveCSS("column-count", String(columns))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await cards.evaluateAll(nodes => nodes.filter(node => {
      const bounds = node.getBoundingClientRect()
      return !bounds.width || bounds.left < -1 || bounds.right > node.ownerDocument.documentElement.clientWidth + 1 ||
        node.scrollWidth > node.clientWidth + 1
    }).map(node => node.getAttribute("data-preview")))).toEqual([])
  }
  await expect(frame.locator('[aria-hidden="true"] [data-slot="skeleton"]').first()).toBeVisible()
})

test("card controls handle keyboard input and keep dialogs in the visible part of a long page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto("/examples/cards")
  const frame = page.frameLocator(".home-cards-frame")
  const trigger = frame.getByRole("button", { name: "Alert Dialog" })
  await trigger.click()
  const modal = frame.getByRole("alertdialog", { name: "Allow accessory to connect?" })
  await expect(modal.getByRole("button", { name: "Don’t allow" })).toBeFocused()
  await expect(modal).toBeInViewport({ ratio: 0.95 })
  await page.evaluate(() => window.scrollBy(0, 160))
  await expect(modal).toBeInViewport({ ratio: 0.95 })
  await modal.getByRole("button", { name: "Allow", exact: true }).press("Enter")
  await expect(trigger).toBeFocused()
  await expect(frame.getByText("Preview · Access allowed")).toBeVisible()
  const menu = frame.getByRole("button", { name: "Open quick actions" })
  await menu.press("Enter")
  await frame.getByRole("menuitem", { name: "Mark as Read" }).click()
  await expect(menu).toBeFocused()
  await expect(frame.getByText("Preview · Marked as read")).toBeVisible()
  await frame.getByRole("button", { name: "View Analytics" }).click()
  await expect(frame.getByText("418.2K", { exact: true })).toBeVisible()
  await frame.getByRole("button", { name: "Hide Analytics" }).click()
  await expect(frame.getByText("418.2K", { exact: true })).toHaveCount(0)
})
