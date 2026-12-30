import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { shareImage } from "./share-image.mjs"

const root = path.resolve(import.meta.dirname, "..")
globalThis.__FICT_SSR_BASE__ = root
const { getMarkdownFiles, namedPresetFiles, getSearchIndex, changelogRss, sitemap, robots, shareCards } = await import("../dist/server/entry-server.js")
writeFileSync(path.join(root, "dist/client/rss.xml"), changelogRss())
writeFileSync(path.join(root, "dist/client/sitemap.xml"), sitemap())
writeFileSync(path.join(root, "dist/client/robots.txt"), robots())
const presets = path.join(root, "dist/client/r/presets")
mkdirSync(presets, { recursive: true })
for (const [file, content] of namedPresetFiles()) writeFileSync(path.join(presets, file), content)
const files = getMarkdownFiles()
for (const [name, source] of files) {
  const file = path.join(root, "dist/client", name)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, source, "utf8")
}
console.log("Exported " + (files.size - 2) + " Markdown files including aliases and both llms indexes")
const api = path.join(root, "dist/client/api")
mkdirSync(api, { recursive: true })
const entries = getSearchIndex()
writeFileSync(path.join(api, "search.json"), JSON.stringify(entries))
console.log("Exported " + entries.length + " search entries")

// The static host cannot run /og with a query string. Export only canonical
// cards, sharing each PNG across all aliases and both social metadata formats.
const cards = [...shareCards().values()]
for (let i = 0; i < cards.length; i += 4) {
  await Promise.all(cards.slice(i, i + 4).map(async card => {
    const file = path.join(root, "dist/client", card.path)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, await shareImage(card))
  }))
}
console.log("Exported " + cards.length + " share images")
