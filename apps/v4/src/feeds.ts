import { docAliases } from "./doc-aliases"
import { docsOrigin } from "./doc-markdown"
import { canonicalPath, escapeMarkup, shareCard } from "./document-head"
import { resolveRoute } from "./server-data"

const changelog = docsOrigin + "/docs/changelog"

// An "Unreleased" section is useful to readers but must not notify subscribers
// of a release. Only dated, explicitly versioned level-two headings are items.
export function changelogRss() {
  const doc = resolveRoute("/docs/changelog").doc
  if (!doc) throw new Error("Missing Fict changelog")
  const items: string[] = []
  for (const [index, block] of doc.blocks.entries()) {
    if (block.kind !== "heading" || block.level !== 2) continue
    const release = /^(\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)$/.exec(block.text)
    if (!release) continue
    const [, version, date] = release
    const summary = doc.blocks[index + 1]
    if (!block.id || summary?.kind !== "paragraph") throw new Error("Incomplete release " + version)
    const url = escapeMarkup(changelog + "#" + block.id)
    const timestamp = new Date(date + "T00:00:00Z")
    if (timestamp.toISOString().slice(0, 10) !== date) throw new Error("Invalid release date " + date)
    items.push(`    <item>
      <title>Fict shadcn ${version}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${timestamp.toUTCString()}</pubDate>
      <description>${escapeMarkup(summary.text)}</description>
    </item>`)
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Fict shadcn releases</title>
    <link>${changelog}</link>
    <description>${escapeMarkup(doc.description)}</description>
    <atom:link href="${docsOrigin}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`
}

export function getStaticRoutes(): string[] {
  const route = resolveRoute("/")
  const routes = [
    "/",
    "/create",
    "/typeset",
    "/sera",
    "/docs",
    "/components",
    ...docAliases.keys(),
    ...route.docs.map((doc) => (doc.slug ? `/docs/${doc.slug}` : "/docs")),
    "/examples",
    "/examples/cards",
    ...route.examplePages.map((example) => `/examples/${example.slug}`),
    "/charts",
    ...route.chartTypes.map((chartType) => `/charts/${chartType}`),
    "/blocks",
    ...route.blockCategories.map((category) => `/blocks/${category}`),
    "/themes",
    "/colors",
  ]

  return Array.from(new Set(routes))
}

export function shareCards() {
  const cards = new Map<string, ReturnType<typeof shareCard>>()
  for (const url of new Set(getStaticRoutes().map(canonicalPath))) {
    const route = resolveRoute(url)
    if (route.status !== 200) throw new Error("Invalid canonical page " + url)
    const card = shareCard(route)
    if (cards.has(card.path)) throw new Error("Duplicate image " + card.path)
    cards.set(card.path, card)
  }
  return cards
}

export function sitemap() {
  const urls = new Set(getStaticRoutes().map(canonicalPath))
  const entries = Array.from(urls, url => "  <url><loc>" + escapeMarkup(docsOrigin + url) + "</loc></url>")
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`
}

export function robots() {
  return "User-agent: *\nAllow: /\nSitemap: " + docsOrigin + "/sitemap.xml\n"
}
