import { expect, test } from "@playwright/test"
import { encodePreset, resolvePreset } from "../../../packages/styles/src/preset"

test("compiled previews load the requested style, glyphs, direction and fonts", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto("/preview/index.html?item=button-demo&preset=mira&rtl=true&pointer=true")
  const button = page.getByRole("button", { name: "Button" })
  await expect(button).toHaveCSS("height", "28px")
  await expect(button).toHaveCSS("cursor", "pointer")
  await expect(button).toHaveCSS("direction", "rtl")
  await expect(button).toHaveCSS("font-family", /Inter Variable/)
  const preset = encodePreset({ ...resolvePreset("sera"), radius: "none" })
  await page.goto(`/preview/index.html?item=button-demo&preset=${preset}`)
  await expect(button).toHaveCSS("height", "40px")
  await expect(button).toHaveCSS("border-radius", "0px")
  await expect(button).toHaveCSS("font-family", /Noto Sans Variable/)
  expect(await page.evaluate(async () => {
    await document.fonts.ready
    return Array.from(document.fonts).some(font => font.family.includes("Noto Sans") && font.status === "loaded")
  })).toBe(true)
  await page.goto("/preview/index.html?item=component-icons-demo&preset=mira")
  await expect(page.locator('svg[data-icon-library="hugeicons"]')).toHaveCount(5)
  await page.goto("/preview/index.html?item=component-icons-demo&preset=__proto__")
  await expect(page.locator('svg[data-icon-library="lucide"]')).toHaveCount(5)
  expect(errors).toEqual([])
})
