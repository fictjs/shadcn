import { buildSiteSearchEntries, searchSite } from "./site-search"
import { resolveRoute } from "./server-data"
import { withSiteBasePath } from "./site-path"

let index: ReturnType<typeof buildSiteSearchEntries> | undefined
export function getSearchIndex() {
  return index ??= buildSiteSearchEntries(resolveRoute("/"))
}

export function searchPages(query: string) {
  return searchSite(getSearchIndex(), query).map(entry => ({
    id: entry.href, url: withSiteBasePath(entry.href), type: "page", content: entry.title,
    description: entry.description, breadcrumbs: [entry.kind],
  }))
}
