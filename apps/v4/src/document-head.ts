import { docAliases } from "./doc-aliases"
import { docsOrigin } from "./doc-markdown"
import type { ResolvedRoute } from "./types"

const descriptions: Partial<Record<ResolvedRoute["kind"], string>> = {
  home: "Build a Fict design system with accessible components, editable application blocks and live examples.",
  examples: "Browse Fict component recipes and working examples of dashboards, tasks, authentication, chat and RTL interfaces.",
  blocks: "Preview and install complete Fict page layouts, forms, calendars and dashboards.",
  charts: "Explore interactive Fict charts, inspect their source and copy the installation command.",
  themes: "Preview shadcn palettes in light and dark mode and copy the tokens into your Fict app.",
  colors: "Browse color scales and copy CSS colors in OKLCH, HSL, RGB and hex.",
  create: "Choose a Fict starter, style, fonts, color palette and icons. Preview the result and generate a CLI command.",
  typeset: "Try fonts, spacing and readable line lengths for Markdown and streaming messages.",
  sera: "Try the Sera preset in a Fict publishing workspace with an article editor, analytics and media library.",
  "not-found": "The requested Fict shadcn page could not be found.",
}

export function escapeMarkup(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;")
}

export function canonicalPath(pathname: string) {
  if (pathname === "/charts") return "/charts/area"
  return pathname === "/components" ? "/docs/components" : docAliases.get(pathname) ?? pathname
}

export function documentHead(route: ResolvedRoute) {
  const title = escapeMarkup(route.pageTitle)
  const description = escapeMarkup(route.doc?.description || route.activeExample?.description ||
    descriptions[route.kind] || descriptions.home!)
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
  ]
  if (route.status !== 200) {
    head.push('<meta name="robots" content="noindex" />')
  } else {
    const canonical = escapeMarkup(docsOrigin + canonicalPath(route.pathname))
    head.push(
      `<link rel="canonical" href="${canonical}" />`,
      `<meta property="og:url" content="${canonical}" />`,
      '<meta property="og:site_name" content="Fict shadcn" />',
      '<meta property="og:type" content="website" />',
      `<meta property="og:title" content="${title}" />`,
      `<meta property="og:description" content="${description}" />`,
      `<meta property="og:image" content="${docsOrigin}/opengraph-image.png" />`,
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:image" content="${docsOrigin}/twitter-image.png" />`,
    )
  }
  return head.join("\n    ")
}
