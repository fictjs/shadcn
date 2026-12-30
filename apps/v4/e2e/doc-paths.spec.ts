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
