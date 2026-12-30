import { designCss, designFonts, radiusScale, type Design } from "../../../packages/styles/src/design"
import { isPresetValue, resolvePreset, type PresetConfig } from "../../../packages/styles/src/preset"

const styles = import.meta.glob<Record<string, string>>("./generated/src/design/styles/*.json", { import: "default" })
const catalogs = import.meta.glob<Record<string, unknown>>("./generated/src/design/catalog/*.ts")
const glyphs = import.meta.glob<Record<string, unknown>>("./generated/src/design/glyphs/*.ts")
const fonts = import.meta.glob("./generated/src/design/fonts/*.ts")
const search = new URLSearchParams(location.search)
const frame = window.frameElement
const sheet = document.createElement("style")
const documentRoot = document.documentElement
let groups: Record<string, string> = {}
let icons: Record<string, unknown> = {}
let version = 0
let current = ""

export function previewGroup(key: string, fallback: string) {
  return groups[key] ?? fallback
}

export function previewGlyph(name: string) {
  if (typeof icons[name] !== "function") throw new Error("Unknown component glyph " + name)
  return icons[name]
}

export function previewCatalog() {
  const library = project().design.iconLibrary ?? "lucide"
  return catalogs["./generated/src/design/catalog/" + library + ".ts"]()
}

function option(name: string) {
  return document.getElementById("preview")?.getAttribute("data-" + name) ?? frame?.getAttribute("data-" + name) ?? search.get(name)
}

function project() {
  const code = option("preset")
  let preset: PresetConfig | undefined
  if (code) {
    try {
      preset = resolvePreset(code)
    } catch {
      // A broken share link should still render a working default preview.
    }
  }
  const { style, ...settings } = preset ?? {}
  const design: Design = { ...settings }
  const font = option("font")
  if (!preset && isPresetValue("font", font)) design.font = font
  if (option("rtl") === "true") design.rtl = true
  if (option("pointer") === "true") design.pointer = true
  return { style, design }
}

// Style groups and glyph bindings must be ready before importing a demo.
// Color and type changes can then update in place without losing form state.
export async function prepareDesign() {
  const { style, design } = project()
  if (design.rtl) documentRoot.dir = "rtl"
  const library = design.iconLibrary ?? "lucide"
  const [map, shapes] = await Promise.all([
    style ? styles["./generated/src/design/styles/" + style + ".json"]() : {},
    glyphs["./generated/src/design/glyphs/" + library + ".ts"](),
    syncDesign(),
  ])
  groups = map
  icons = shapes
}

export function hasPreset() {
  return Boolean(project().style)
}

export async function syncDesign() {
  const { style, design } = project()
  const key = JSON.stringify(design)
  if (key === current) return
  const request = ++version
  current = key
  if (!Object.keys(design).length) {
    sheet.remove()
    return
  }
  const [{ THEMES }] = await Promise.all([
    import("../registry/themes"),
    ...designFonts(design).map(font => fonts["./generated/src/design/fonts/" + font.name + ".ts"]()),
  ])
  if (request !== version) return
  const radius = style ? Object.entries(radiusScale)
    .map(([size, scale]) => `--preview-radius-${size}: calc(var(--radius) * ${scale});`).join(" ") : ""
  sheet.textContent = designCss(design, THEMES) + (radius ? `\n:root { ${radius} }` : "")
  document.head.appendChild(sheet)
}
