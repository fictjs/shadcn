import { expect, test } from "@playwright/test"

const origin = "https://fictjs.github.io/shadcn"

test("SSR publishes page-specific descriptions and share URLs", async ({ page, request }) => {
  await page.goto("/docs/installation/?source=sample")
  const description = "Configure Fict shadcn and install your first component."
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description)
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", description)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title())
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + "/docs/installation")
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/site.webmanifest")
  const manifest = await (await request.get("/site.webmanifest")).json()
  expect(manifest.name).toBe("Fict shadcn")
  for (const icon of manifest.icons) {
    expect(icon.src).toMatch(/^\.\//)
    expect((await request.get("/" + icon.src)).headers()["content-type"]).toContain("image/png")
  }
  const charts = await (await request.get("/charts")).text()
  expect(charts).toContain("Beautiful Charts &amp; Graphs")
  expect(charts).not.toContain("Beautiful Charts &amp;amp; Graphs")
  await page.goto("/components")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + "/docs/components")
  const missing = await page.goto("/unlisted-page")
  expect(missing?.status()).toBe(404)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex")
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
