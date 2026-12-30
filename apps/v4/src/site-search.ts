import type { ResolvedRoute } from "./types"

export interface SiteSearchEntry {
  href: string
  title: string
  kind: string
  description: string
  keywords: string
}

export function formatDisplayLabel(value: string): string {
  const normalized = value.replace(/[-_]/g, " ").replace(/\s+/g, " ").trim()
  return normalized
}

export function docExampleLinks(route: ResolvedRoute): Record<string, string> {
  const links: Record<string, string> = {}
  for (const [href, names] of Object.entries(route.examplesByDoc)) {
    for (const name of names) links[name] = `${href}#example-${name}`
  }
  return links
}

export function buildSiteSearchEntries(route: ResolvedRoute): SiteSearchEntry[] {
  const entries: SiteSearchEntry[] = []
  const seen = new Set<string>()

  const pushEntry = (entry: SiteSearchEntry) => {
    const key = `${entry.href}::${entry.title}`
    if (seen.has(key)) {
      return
    }

    seen.add(key)
    entries.push(entry)
  }

  pushEntry({
    href: "/",
    title: "Home",
    kind: "Page",
    description: "Landing page with the design-system overview and featured examples.",
    keywords: "home root landing page overview",
  })
  pushEntry({
    href: "/docs",
    title: "Docs",
    kind: "Page",
    description: "Browse the full documentation tree.",
    keywords: "docs documentation getting started installation",
  })
  pushEntry({
    href: "/docs/components",
    title: "Components",
    kind: "Page",
    description: "Browse component documentation.",
    keywords: "components ui docs registry",
  })
  pushEntry({
    href: "/examples",
    title: "Examples",
    kind: "Page",
    description: "Explore live examples and application shells.",
    keywords: "examples live dashboard tasks playground authentication rtl",
  })
  pushEntry({
    href: "/examples/cards",
    title: "Cards",
    kind: "Example",
    description: "Try the responsive card gallery, with payments, analytics and a message scroller.",
    keywords: "cards home dashboard chat controls notifications savings",
  })
  pushEntry({
    href: "/charts/area",
    title: "Charts",
    kind: "Page",
    description: "Preview chart blocks and graph styles.",
    keywords: "charts area bar line pie radar radial tooltip",
  })
  pushEntry({
    href: "/blocks",
    title: "Blocks",
    kind: "Page",
    description: "Browse higher-level UI blocks.",
    keywords: "blocks layouts auth dashboard sidebar login",
  })
  pushEntry({
    href: "/themes",
    title: "Themes",
    kind: "Page",
    description: "Customize accent colors and preview tokens.",
    keywords: "themes colors accents customizer",
  })
  pushEntry({
    href: "/colors",
    title: "Colors",
    kind: "Page",
    description: "Inspect the Tailwind color scales.",
    keywords: "colors palette tailwind oklch hsl rgb hex",
  })
  pushEntry({
    href: "/typeset",
    title: "Typeset",
    kind: "Page",
    description: "Pick fonts and spacing for Markdown and streaming messages.",
    keywords: "typeset typography fonts settings rhythm leading size markdown chat",
  })
  pushEntry({
    href: "/create",
    title: "New Project",
    kind: "Page",
    description: "Generate a starter project and preview the design system.",
    keywords: "create new project starter template theme font",
  })

  pushEntry({
    href: "/sera",
    title: "Sera",
    kind: "Page",
    description: "Try the Sera preset in a working editorial dashboard.",
    keywords: "style typography preset publishing article editor photo media library",
  })

  for (const doc of route.docs) {
    const href = doc.slug ? `/docs/${doc.slug}` : "/docs"
    const isComponentDoc = doc.slug.startsWith("components/")
    pushEntry({
      href,
      title: doc.title,
      kind: isComponentDoc ? "Component" : "Docs",
      description: doc.description || doc.section || "Documentation page",
      keywords: `${doc.title} ${doc.slug} ${doc.section} ${doc.description}`.trim(),
    })
  }

  for (const example of route.examplePages) {
    pushEntry({
      href: `/examples/${example.slug}`,
      title: example.title,
      kind: "Example",
      description: example.description,
      keywords: `${example.slug} example live demo`,
    })
  }

  const exampleLinks = docExampleLinks(route)
  for (const example of Object.keys(exampleLinks).sort()) {
    pushEntry({
      href: exampleLinks[example],
      title: formatDisplayLabel(example),
      kind: "Example",
      description: `View ${formatDisplayLabel(example)} in the component documentation.`,
      keywords: `${example} example live demo`,
    })
  }

  for (const chartType of route.chartTypes) {
    pushEntry({
      href: `/charts/${chartType}`,
      title: `${formatDisplayLabel(chartType)} charts`,
      kind: "Chart",
      description: `Browse ${formatDisplayLabel(chartType)} chart previews.`,
      keywords: `${chartType} charts graph data visualization`,
    })
  }

  for (const block of route.blocks) {
    const category = block.categories.find(name => route.blockCategories.includes(name)) || "all"
    pushEntry({
      href: "/blocks/" + category + "#" + block.name,
      title: formatDisplayLabel(block.name),
      kind: "Block",
      description: block.description,
      keywords: block.name + " " + block.categories.join(" "),
    })
  }
  for (const chart of route.charts) {
    const type = chart.split("-")[1]
    pushEntry({
      href: "/charts/" + type + "#" + chart,
      title: formatDisplayLabel(chart),
      kind: "Chart",
      description: "Preview the Fict chart and inspect its source.",
      keywords: chart + " visualization graph",
    })
  }
  return entries
}

export function searchSite(entries: SiteSearchEntry[], query: string) {
  const normalize = (value: string) => formatDisplayLabel(value.toLowerCase().replaceAll("/", " "))
  const text = normalize(query)
  if (!text) return entries.slice(0, 10)
  const words = text.split(" ")
  const matches = entries.flatMap(entry => {
    const title = normalize(entry.title)
    if (title === text) return [{ score: 0, entry }]
    if (title.startsWith(text)) return [{ score: 1, entry }]
    if (title.includes(text)) return [{ score: 2, entry }]
    const haystack = normalize([entry.title, entry.kind, entry.description, entry.keywords].join(" "))
    return words.every(word => haystack.includes(word)) ? [{ score: 3, entry }] : []
  }).sort((a, b) => a.score - b.score)
  const exact = matches.filter(match => match.score === 0)
  return (exact.length ? exact : matches).slice(0, 12).map(match => match.entry)
}
