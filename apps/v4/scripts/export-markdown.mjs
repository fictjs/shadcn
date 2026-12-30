import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
globalThis.__FICT_SSR_BASE__ = root
const { getMarkdownFiles } = await import("../dist/server/entry-server.js")
const files = getMarkdownFiles()
for (const [name, source] of files) {
  const file = path.join(root, "dist/client", name)
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, source, "utf8")
}
console.log("Exported " + (files.size - 2) + " Fict Markdown guides and both llms indexes")
