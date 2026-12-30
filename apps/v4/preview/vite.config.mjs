import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import fict from "@fictjs/vite-plugin"
import tailwind from "@tailwindcss/postcss"
import autoprefixer from "autoprefixer"
import { prepareDesign } from "./prepare-design.mjs"
import { materializePreviews } from "../scripts/preview-files.mjs"

const root = path.dirname(fileURLToPath(import.meta.url))
const generated = path.join(root, "generated")
const registry = path.resolve(root, "../public/r/fict")
const json = file => JSON.parse(readFileSync(file, "utf8"))

export function preparePreviews() {
  const entries = new Map(json(path.join(registry, "index.json")).map(({ name }) => {
    if (!/^[\w-]+(?:\/[\w-]+)*$/.test(name)) throw new Error("Invalid preview name: " + name)
    return [name, json(path.join(registry, name + ".json"))]
  }))
  const catalog = json(path.resolve(root, "../content/docs/components/fict/preview-catalog.json"))
  rmSync(generated, { recursive: true, force: true })
  cpSync(path.join(root, "scaffold"), generated, { recursive: true })
  const targets = materializePreviews(generated, entries, catalog)
  prepareDesign(generated, entries)
  for (const [name, target] of targets) {
    const file = path.join(generated, "src/entries", name + ".ts")
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, `export { ${target.component} as default } from "${target.path.replace(/^src\//, "@/").replace(/\.tsx$/, "")}"\n`)
  }
  const css = path.join(generated, "src/styles/globals.css")
  writeFileSync(css, readFileSync(css, "utf8").replace('@import "tailwindcss";', '@import "tailwindcss" source(none);'))
}

// The website shell uses resumability. These isolated examples use the same
// client-only Fict compilation as an app created by the CLI.
export default defineConfig(() => {
  preparePreviews()
  const site = (process.env.SITE_BASE_PATH || "/").replace(/\/+$/, "")
  return {
    root,
    publicDir: false,
    base: site + "/preview/",
    // Consumer typechecking runs separately. A language service here would
    // re-index the entire generated catalog on each single-file transform.
    plugins: [fict({ resumable: false, useTypeScriptProject: false })],
    css: { postcss: { plugins: [tailwind(), autoprefixer()] } },
    resolve: { alias: { "@": path.join(generated, "src"), "@preview": root } },
    build: {
      outDir: path.resolve(root, "../dist/client/preview"),
      rollupOptions: {
        input: { index: path.join(root, "index.html"), typeset: path.join(root, "typeset.html") },
      },
      emptyOutDir: true,
      reportCompressedSize: false,
    },
  }
})
