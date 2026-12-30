import { expect, test } from "@playwright/test"
import { docAliases } from "../src/doc-aliases"

test("topic paths expose the original Fict guides without duplicate search results", async ({ request }) => {
  const index = await (await request.get("/llms.txt")).text()
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const entries = await (await request.get("/api/search.json")).json()
  const paths = new Set<string>(entries.map((item: { href: string }) => item.href))
  for (const [alias, target] of docAliases) {
    const page = await request.get(alias + "/")
    expect(page.status(), alias).toBe(200)
    expect(await page.text()).toContain('rel="canonical" href="https://fictjs.github.io/shadcn' + target + '"')
    const markdown = await (await request.get(target + ".md")).text()
    expect(markdown, target).toMatch(/^# /)
    expect(await (await request.get(alias + ".md")).text()).toBe(markdown)
    expect(await (await request.get(alias.replace("/docs/", "/llm/"))).text()).toBe(markdown)
    expect(index).not.toContain(alias + ".md")
    expect(sitemap).not.toContain(alias + "</loc>")
    expect(paths.has(alias)).toBe(false)
    expect(paths.has(target), target).toBe(true)
  }
})

test("utility documentation paths run the real Tailwind previews", async ({ page }) => {
  await page.goto("/docs/utils/shimmer")
  const shimmer = page.frameLocator('#example-shimmer-demo iframe').getByRole("status")
  await expect(shimmer).toHaveCSS("animation-name", "tw-shimmer")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(shimmer).toHaveCSS("animation-name", "none")
  await page.goto("/docs/utils/scroll-fade")
  const region = page.frameLocator('#example-scroll-fade-demo iframe').getByRole("region", { name: "Vertical scroll-fade list" })
  await region.press("End")
  await expect.poll(() => region.evaluate(node => node.scrollTop)).toBeGreaterThan(0)
})

test("the AI Elements guide links to every Fict recipe and both local transports", async ({ page }) => {
  await page.goto("/docs/ai-elements")
  await expect(page.getByRole("heading", { name: "AI Elements", level: 1 })).toBeVisible()
  const targets = Array.from(docAliases.keys()).filter(path => path.startsWith("/docs/ai-elements/fict/") ||
    path.startsWith("/docs/helpers/"))
  expect(targets).toHaveLength(23)
  for (const href of targets) await expect(page.locator('a[href="' + href + '"]').first()).toBeAttached()
  await page.getByRole("link", { name: "chat workspace" }).click()
  await expect(page).toHaveURL(/\/docs\/ai-elements\/fict\/chat$/)
  await expect(page.locator("#example-chat-demo")).toBeVisible()
})

test("dark mode guides keep the starter and first-paint script in sync", async ({ page, request }) => {
  const root = "/docs/dark-mode"
  await page.goto(root)
  await expect(page.locator("#avoid-an-initial-flash")).toBeVisible()
  const example = await (await request.get("/r/fict/mode-toggle.json")).json()
  const key = example.files[0].content.match(/storageKey="([^"]+)"/)?.[1]
  expect(key).toBeTruthy()
  await expect(page.locator("article")).toContainText(key)
  for (const template of ["vite", "kit", "start"]) {
    const route = root + "/" + template
    await expect(page.locator('article a[href="' + route + '"]').first()).toBeAttached()
    const content = await (await request.get(route + ".md")).text()
    expect(content).toContain("fictcn init --template " + template + " --name dark-" + template + " --preset nova mode-toggle")
    expect(content).toContain(key)
    expect(content).toContain("#avoid-an-initial-flash")
  }
})

test("RTL template guides connect the project, document and font settings", async ({ page, request }) => {
  await page.goto("/docs/rtl")
  await expect(page.locator("#choose-fonts")).toBeVisible()
  for (const language of ["arabic", "hebrew"]) {
    await expect(page.locator("article")).toContainText("@fontsource-variable/noto-sans-" + language)
  }
  for (const template of ["vite", "kit", "start"]) {
    const route = "/docs/rtl/" + template
    await expect(page.locator('article a[href="' + route + '"]').first()).toBeAttached()
    const content = await (await request.get(route + ".md")).text()
    expect(content).toContain("fictcn init --template " + template + " --name rtl-" + template + " --preset nova --rtl rtl-01")
    expect(content).toContain('dir="rtl"')
    expect(content).toContain('lang="ar"')
    expect(content).toContain("#choose-fonts")
  }
})

test("the first project guide uses the installed block path and export", async ({ page, request }) => {
  await page.goto("/docs/installation")
  await page.getByRole("link", { name: "build your first card", exact: true }).click()
  await expect(page).toHaveURL(/\/docs\/new$/)
  const article = page.locator("article")
  await expect(article).toContainText("fictcn add button card")
  const block = await (await request.get("/r/fict/login-03.json")).json()
  const { path, content } = block.files[0]
  const moduleName = path.replace(/^src\//, "@/").replace(/\.tsx$/, "")
  const component = content.match(/export function (\w+)/)?.[1]
  expect(component).toBeTruthy()
  const statement = "import { " + component + " } from '" + moduleName + "'"
  await expect(article).toContainText(statement)
  expect(await (await request.get("/docs/new.md")).text()).toContain(statement)
})

test("Fict resources and community designs link to the matching projects", async ({ page }) => {
  await page.goto("/docs")
  const article = page.locator("article")
  await article.getByRole("link", { name: "project resources" }).click()
  await expect(page).toHaveURL(/\/docs\/official$/)
  await expect(article.getByRole("link", { name: "npm for @fictjs/shadcn" })).toHaveAttribute(
    "href", "https://www.npmjs.com/package/@fictjs/shadcn",
  )
  await expect(article.getByRole("link", { name: "shadcn-ui/ui" })).toHaveAttribute("href", "https://github.com/shadcn-ui/ui")
  await page.goto("/docs/theming")
  await article.getByRole("link", { name: "Figma guide" }).click()
  await expect(page).toHaveURL(/\/docs\/figma$/)
  await expect(article.getByRole("link", { name: "Create", exact: true })).toHaveAttribute("href", "/create")
  await expect(article.getByRole("link", { name: "upstream Figma directory" })).toHaveAttribute("href", "https://ui.shadcn.com/docs/figma")
})
