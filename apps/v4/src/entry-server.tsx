import { renderToString } from "@fictjs/ssr"

import { App } from "./App"
import { localizeRtlMarkup } from "./rtl-localization"
import { resolveRoute } from "./server-data"
import "./styles.css"

export { getSearchIndex, searchPages } from "./search-assets"
export { getMarkdownFiles } from "./markdown-assets"

// SSR and static export both load the build manifest before importing this module.
// Keep the loader ready for the first click without waiting for another request.
const manifest = (globalThis as Record<string, unknown>).__FICT_MANIFEST__
const manifestMarkup = manifest
  ? `<script type="application/json" id="fict-client-manifest">${JSON.stringify(manifest).replace(/</g, "\\u003c")}</script>`
  : ""

export interface RenderResult {
  html: string
  status: number
  title: string
}

export function render(url: string): RenderResult {
  const route = resolveRoute(url)
  let html = renderToString(() => <App route={route} />, {
    includeContainer: true,
    includeSnapshot: true,
    containerId: "app",
  })
  if (route.exampleSlug === "rtl") {
    html = localizeRtlMarkup(html, "ar")
  }

  return {
    html: manifestMarkup + html,
    status: route.status,
    title: route.pageTitle,
  }
}

export function getStaticRoutes(): string[] {
  const route = resolveRoute("/")
  const routes = [
    "/",
    "/create",
    "/typeset",
    "/docs",
    "/components",
    ...route.docs.map((doc) => (doc.slug ? `/docs/${doc.slug}` : "/docs")),
    "/examples",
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
