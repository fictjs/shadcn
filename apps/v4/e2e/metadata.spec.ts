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

test("the release feed links to dated changelog entries only", async ({ page }) => {
  await page.goto("/docs/changelog")
  await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute("href", "/rss.xml")
  await expect(page.getByRole("link", { name: "subscribe to release notes" })).toHaveAttribute("href", "/rss.xml")
  const releases = await page.evaluate(async () => {
    const response = await fetch("/rss.xml")
    const doc = new DOMParser().parseFromString(await response.text(), "application/xml")
    return Array.from(doc.querySelectorAll("channel item"), item => {
      const url = new URL(item.querySelector("link")!.textContent!)
      return {
        title: item.querySelector("title")?.textContent,
        date: new Date(item.querySelector("pubDate")!.textContent!).toISOString().slice(0, 10),
        heading: document.getElementById(url.hash.slice(1))?.textContent,
        path: url.origin + url.pathname,
      }
    })
  })
  expect(releases).toEqual([
    ["0.7.1", "2027-01-02"],
    ["0.7.0", "2026-12-31"],
    ["0.6.0", "2026-12-29"],
    ["0.5.0", "2026-12-27"],
  ].map(([version, date]) => ({
    title: "Fict shadcn " + version, date, heading: version + " (" + date + ")", path: origin + "/docs/changelog",
  })))
})

test("the sitemap lists canonical routes and excludes duplicate page aliases", async ({ request }) => {
  const map = await request.get("/sitemap.xml")
  expect(map.headers()["content-type"]).toContain("application/xml")
  const urls = Array.from((await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1])
  expect(urls).toEqual([...new Set(urls)])
  for (const route of ["/", "/sera", "/docs/changelog", "/docs/components", "/charts/area", "/examples/rtl"]) {
    expect(urls).toContain(origin + route)
  }
  expect(urls).not.toContain(origin + "/components")
  expect(urls).not.toContain(origin + "/charts")
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: " + origin + "/sitemap.xml")
})

test("social cards use canonical static PNGs and support custom titles on the server", async ({ page, request }) => {
  const png = async (url: string) => {
    const response = await request.get(url)
    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("image/png")
    const bytes = await response.body()
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 628])
    return bytes
  }
  await page.goto("/components")
  const path = "/og/docs/components.png"
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", origin + path)
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", origin + path)
  const first = await png(path)
  expect(first.equals(await png("/og/index.png"))).toBe(false)
  const sample = await png("/og?title=Colors%20%26%20Styles&description=First")
  expect(sample.equals(await png("/og?title=Colors%20%26%20Styles&description=Second"))).toBe(false)
  expect(sample.equals(await png("/og?title=Other&description=First"))).toBe(false)
  for (const query of ["title=", "title=x&title=y", "description=" + "a".repeat(421), "title=%00"]) {
    expect((await request.get("/og?" + query)).status()).toBe(400)
  }
})
