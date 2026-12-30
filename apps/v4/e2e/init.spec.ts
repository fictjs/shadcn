import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"

test("Create serves the same registry base and instructions on Node and static hosting", async ({ request }) => {
  const { presets } = await (await request.get("/r/config.json")).json()
  expect(presets.length).toBeGreaterThan(0)
  for (const { name } of presets) {
    const [dynamic, file, guide, saved] = await Promise.all([
      request.get("/init?preset=" + name), request.get("/r/presets/" + name + ".json"),
      request.get("/init/md?preset=" + name), request.get("/r/presets/" + name + ".md"),
    ])
    expect(await dynamic.json()).toEqual(await file.json())
    expect(guide.headers()["content-type"]).toContain("text/markdown")
    expect(await guide.text()).toEqual(await saved.text())
    expect(await guide.text()).toContain("fictcn apply " + (await file.json()).meta.preset)
  }
  const design = await (await request.get("/init?base=fict&preset=sera&rtl=true&only=theme")).json()
  expect(design.registryDependencies).toEqual([])
  expect(design.config).toEqual({ tailwind: { baseColor: "taupe" }, menuAccent: "subtle", menuColor: "default" })
  expect(design.cssVars.light["--fictcn-background"]).toMatch(/^oklch/)
  const markdown = await request.get("/init/md/?preset=sera&rtl=true&pointer=true&template=kit")
  expect(await markdown.text()).toContain("fictcn init --template kit --name my-app --preset b4xFeBLg4O --rtl --pointer")
  for (const endpoint of ["/init", "/init/md"]) {
    for (const query of ["", "preset=bad!", "preset=lyra&only=constructor", "preset=sera&rtl=1"]) {
      expect((await request.get(endpoint + "?" + query)).status()).toBe(400)
    }
  }
})

test("custom preset downloads stay in sync without contacting the init server", async ({ page, request }) => {
  const apiRequests: string[] = []
  page.on("request", req => {
    if (new URL(req.url()).pathname.startsWith("/init")) apiRequests.push(req.url())
  })
  await page.goto("/create?preset=sera&rtl=true")
  const scope = page.getByRole("combobox", { name: "Export" })
  const download = async (button: string, file: string) => {
    const pending = page.waitForEvent("download")
    await page.getByRole("button", { name: button, exact: true }).click()
    const saved = await pending
    expect(saved.suggestedFilename()).toBe(file)
    return readFile(await saved.path(), "utf8")
  }
  await page.getByLabel("Pointer cursor").check()
  await page.getByLabel("Theme color", { exact: true }).selectOption("blue")
  const code = await page.getByRole("status", { name: "Preset code" }).textContent()
  const query = "?preset=" + code + "&rtl=true&pointer=true"
  const full = JSON.parse(await download("Registry JSON", "fict-sera.json"))
  expect(full).toEqual(await (await request.get("/init" + query)).json())
  expect(full.meta).toEqual({ preset: code, pointer: true, rtl: true })
  await scope.selectOption("font")
  const font = JSON.parse(await download("Registry JSON", "fict-sera-font.json"))
  expect(font.registryDependencies).toEqual(["font-noto-sans", "font-heading-playfair-display"])
  expect(font.config).toBeUndefined()
  expect(font.cssVars.dark).toBeUndefined()
  await scope.selectOption("theme,font")
  const source = await download("Setup guide", "fict-sera-theme-font.md")
  expect(source).toEqual(await (await request.get("/init/md" + query + "&only=theme,font")).text())
  expect(source).toContain("fictcn apply " + code + " --only theme,font")
  expect(apiRequests).toEqual([])
  await page.getByRole("button", { name: "Reset", exact: true }).click()
  await expect(scope).toBeHidden()
  await page.getByRole("combobox", { name: "Preset", exact: true }).selectOption("rhea")
  await expect(scope).toHaveValue("all")
  await page.setViewportSize({ width: 320, height: 720 })
  await page.getByRole("group", { name: "Workspace panels" }).getByRole("button", { name: "Design" }).click()
  await scope.scrollIntoViewIfNeeded()
  for (const button of await page.locator("[data-download-preset]").all()) {
    expect(await button.evaluate(node => node.clientWidth >= node.scrollWidth &&
      node.getBoundingClientRect().height >= 44 && node.getBoundingClientRect().right <= innerWidth)).toBe(true)
  }
})

test("setup guide downloads preserve the project and selected item", async ({ page, request }) => {
  const query = "?preset=sera&project=field-kit&template=kit&monorepo=true&item=button-group-example&rtl=true"
  await page.goto("/create" + query)
  const guide = page.getByRole("button", { name: "Setup guide" })
  const name = page.getByRole("textbox", { name: "Project name" })
  await expect(name).toHaveValue("field-kit")
  await name.fill("wrong;name")
  await expect(guide).toBeDisabled()
  await name.fill("field-kit")
  const pending = page.waitForEvent("download")
  await guide.click()
  const text = await readFile(await (await pending).path(), "utf8")
  expect(text).toEqual(await (await request.get("/init/md" + query)).text())
  expect(text).toContain("fictcn init --template kit --name field-kit --monorepo --preset b4xFeBLg4O --rtl button-group-example\ncd field-kit\npnpm dev")
  expect(text).toContain("fictcn add button-group-example\nfictcn doctor")
  expect(text).toContain("project=field-kit&monorepo=true&item=button-group-example")
  const block = await (await request.get("/init/md?preset=sera&item=dashboard&project=sample")).text()
  expect(block).toContain("--template vite --name sample --preset b4xFeBLg4O dashboard-01")
  expect(block).toContain("fictcn blocks add dashboard-01")
  for (const extra of ["project=bad%3Bname", "project=--help", "item=--dry-run", "monorepo=1", "item=button&item=input"]) {
    expect((await request.get("/init/md?preset=sera&" + extra)).status()).toBe(400)
  }
})
