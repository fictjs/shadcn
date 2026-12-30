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

test("Create design links restore the same controls, command and stateful preview", async ({ page }) => {
  await page.goto("/create?preset=mira&kind=example&item=input-demo&ref=docs")
  const picker = page.getByRole("combobox", { name: "Preset", exact: true })
  await expect(picker).toHaveValue("mira")
  const live = page.frameLocator(".create-preview-stage iframe")
  const field = live.getByLabel("API Key")
  await field.fill("example")
  const select = (name: string, value: string) => page.getByRole("combobox", { name, exact: true }).selectOption(value)
  await select("Body font", "figtree")
  await select("Radius", "none")
  await select("Heading font", "lora")
  await select("Theme color", "violet")
  await select("Menu color", "inverted-translucent")
  await select("Chart color", "rose")
  await expect(field).toHaveValue("example")
  await expect(field).toHaveCSS("font-family", /Figtree Variable/)
  await expect(field).toHaveCSS("border-radius", "0px")
  await select("Icon library", "phosphor")
  await select("Component style", "lyra")
  await page.getByLabel("Right to left").check()
  await page.getByLabel("Pointer cursor").check()
  await expect(live.locator("html")).toHaveAttribute("dir", "rtl")
  const expected = encodePreset({
    ...resolvePreset("mira"), font: "figtree", fontHeading: "lora", theme: "violet", radius: "none",
    menuColor: "inverted-translucent", chartColor: "rose", iconLibrary: "phosphor", style: "lyra",
  })
  await expect(page.getByLabel("Preset code")).toHaveText(expected)
  await expect(picker).toHaveValue("custom")
  const command = page.locator(".create-command-code code")
  const cli = "pnpm dlx @fictjs/shadcn@latest"
  const result = `${cli} init --preset ${expected} --rtl --pointer\n${cli} add input-demo`
  await expect(command).toHaveText(result)
  expect(new URL(page.url()).searchParams.get("preset")).toBe(expected)
  await page.reload()
  await expect(command).toHaveText(result)
  await expect(page.getByLabel("Right to left")).toBeChecked()
  await expect(page.getByRole("combobox", { name: "Heading font" })).toHaveValue("lora")
  await page.getByRole("button", { name: "Reset", exact: true }).click()
  await expect(page).toHaveURL(/\/create\?ref=docs$/)
  await expect(picker).toHaveValue("")
  await expect(live.locator("#preview")).toHaveAttribute("data-ready", "button")
  await page.goto("/create?preset=constructor&rtl=true&pointer=true")
  await expect(page).toHaveURL(/\/create$/)
  await expect(command).not.toContainText("--preset")
})
