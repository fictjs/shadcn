import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
globalThis.__FICT_SSR_BASE__ = root
const { getMarkdownFiles, getSearchIndex, changelogRss, sitemap, robots } = await import("../dist/server/entry-server.js")
writeFileSync(path.join(root, "dist/client/rss.xml"), changelogRss())
writeFileSync(path.join(root, "dist/client/sitemap.xml"), sitemap())
writeFileSync(path.join(root, "dist/client/robots.txt"), robots())
const files = getMarkdownFiles()
for (const [name, source] of files) {
  const file = path.join(root, "dist/client", name)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, source, "utf8")
}
console.log("Exported " + (files.size - 2) + " Fict Markdown guides and both llms indexes")
const api = path.join(root, "dist/client/api")
mkdirSync(api, { recursive: true })
const entries = getSearchIndex()
writeFileSync(path.join(api, "search.json"), JSON.stringify(entries))
console.log("Exported " + entries.length + " search entries")
