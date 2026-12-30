import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { mapStyleGroups } from "../../../packages/styles/src/markers.ts"
import { fonts } from "../../../packages/styles/src/preset-data.ts"

const packages = fileURLToPath(new URL("../../../packages/", import.meta.url))

// Evaluate only the marked utility groups at module initialization. Rebuilding
// every example eight times would also duplicate all non-visual behavior.
export function prepareDesign(generated, entries) {
  const base = path.join(generated, "src")
  const design = path.join(base, "design")
  const classes = JSON.parse(readFileSync(path.join(packages, "styles/src/classes.json"), "utf8"))
  mkdirSync(path.join(design, "styles"), { recursive: true })
  for (const [key, map] of Object.entries(classes)) {
    writeFileSync(path.join(design, "styles", key + ".json"), JSON.stringify(map, null, 2))
  }
  for (const entry of entries.values()) {
    if (entry.type !== "registry:ui") continue
    for (const file of entry.files) {
      if (!file.path.startsWith("src/components/ui/") || !file.path.endsWith(".tsx")) continue
      const source = file.content
      let code = mapStyleGroups(source, (key, literal, offset) => {
        const expression = `previewGroup("${key}", ${literal})`
        return source.slice(offset - 1, offset) === "=" ? "{" + expression + "}" : expression
      })
      if (code !== source) code = 'import { previewGroup } from "@preview/design"\n' + code
      if (file.path === "src/components/ui/direction.tsx") {
        code = code.replace("const defaultDirection: TextDirection = 'ltr'",
          "const defaultDirection: TextDirection = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'")
      }
      if (code !== source) writeFileSync(path.join(generated, file.path), code)
    }
  }

  // Keep each library and each CSS import in a separate lazy module.
  cpSync(path.join(packages, "icons/src/glyphs"), path.join(design, "glyphs"), { recursive: true })
  cpSync(path.join(packages, "icons/src/glyph.ts"), path.join(design, "glyph.ts"))
  const icons = path.join(base, "lib/component-icons.ts")
  const names = [...readFileSync(icons, "utf8").matchAll(/^export const (\w+Icon) = /gm)]
  if (!names.length) throw new Error("Missing component glyphs")
  writeFileSync(icons, 'import { previewGlyph } from "@preview/design"\n' +
    names.map(([, name]) => `export const ${name} = previewGlyph("${name}")\n`).join(""))
  mkdirSync(path.join(design, "fonts"))
  for (const font of fonts) {
    writeFileSync(path.join(design, "fonts", font.name + ".ts"), `import "${font.dependency}"\n`)
  }
}
