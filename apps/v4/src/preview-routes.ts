import { PRESET_STYLES } from "../../../packages/styles/src/preset"
import { specimens } from "../../../packages/typeset/src"
import { createCatalog, createKindOrder } from "./create-catalog"
import { escapeMarkup } from "./document-head"

// Only names in the built catalog can address a preview chunk. Keep the same
// routing table for Node and static hosts without copying the JS or CSS.
const routes = new Map<string, { item: string; layout: string }>()
for (const kind of createKindOrder) {
  for (const { id, block } of createCatalog[kind]) {
    if (!/^[\w-]+(?:\/[\w-]+)*$/.test(id)) throw new Error("Invalid preview path " + id)
    const layout = block ? "block" : kind === "chart" || kind === "block" ? kind : "demo"
    const target = { item: block ?? id, layout }
    if (kind === "example") routes.set("/examples/fict/" + id, target)
    if (!block) {
      routes.set("/preview/fict/" + id, target)
      routes.set("/view/fict/" + id, target)
    }
  }
}
for (const { value } of specimens) routes.set("/preview/typeset/" + value, { item: value, layout: "typeset" })

export function* previewPaths() {
  for (const route of routes.keys()) {
    yield route
    if (route.startsWith("/view/fict/")) {
      for (const style of PRESET_STYLES) yield route.replace("/view/fict/", "/view/fict-" + style + "/")
    }
  }
}

export function previewDocument(pathname: string, templates: { registry: string; typeset: string }) {
  const style = /^\/view\/fict-([\w-]+)\//.exec(pathname)?.[1]
  if (style && !PRESET_STYLES.some(name => name === style)) return
  const key = pathname.replace(/^\/view\/fict-[\w-]+\//, "/view/fict/").replace(/\/$/, "")
  const target = routes.get(key)
  if (!target) return
  const template = target.layout === "typeset" ? templates.typeset : templates.registry
  const item = escapeMarkup(target.item)
  const preset = style ? ` data-preset="${style}"` : ""
  return template
    .replace("<main ", `<main data-preview-item="${item}" data-layout="${target.layout}"${preset} `)
    .replace(/<title>[^<]*<\/title>/, `<title>${item} · Fict shadcn</title><meta name="robots" content="noindex">`)
}
