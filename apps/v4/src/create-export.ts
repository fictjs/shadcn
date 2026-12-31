import { CN_PACKAGE, RUNTIME_DEPENDENCIES } from "../../../src/core/runtime-dependencies"
import { isProjectName, isProjectTemplate } from "../../../src/core/starter"
import { designSheet, parseDesignParts, type Design, type DesignPart } from "../../../packages/styles/src/design"
import {
  defaultPresets, encodePreset, isPresetBase, isPresetValue, presetValues, resolvePreset,
  type PresetConfig, type PresetKey,
} from "../../../packages/styles/src/preset"
import { THEMES } from "../registry/themes"
import { findCreateItem, itemCommand, outputFlags, type CreateCatalogItem, type CreateFormat } from "./create-catalog"
import { normalizeCreatePreset } from "./create-design"
import { docsOrigin } from "./doc-markdown"

export interface ExportDesign extends CreateFormat {
  preset: PresetConfig
  pointer: boolean
  rtl: boolean
  only?: DesignPart[]
  template?: string
  project?: string
  monorepo?: boolean
  item?: CreateCatalogItem
}

export function parseExportQuery(query: URLSearchParams): ExportDesign {
  const read = (key: string) => {
    if (query.getAll(key).length > 1) throw new Error("Duplicate " + key)
    return query.get(key)
  }
  const flag = (key: string, fallback = false) => {
    const value = read(key)
    if (value !== null && value !== "false" && value !== "true") throw new Error("Invalid " + key)
    return value === null ? fallback : value === "true"
  }
  const base = read("base")
  if (base !== null && base !== "fict" && !isPresetBase(base)) throw new Error("Invalid base")
  const project = read("project")
  if (project !== null && !isProjectName(project)) throw new Error("Invalid project")
  const monorepo = flag("monorepo")
  const name = read("item")
  const item = name !== null ? findCreateItem(name) : undefined
  if (name !== null && !item) throw new Error("Invalid item")
  const template = read("template") ?? (project || monorepo ? "vite" : null)
  if (template !== null && !isProjectTemplate(template)) throw new Error("Use the vite, kit or start template")
  const code = read("preset")
  const style = read("style")
  if (code === null && !isPresetValue("style", style)) throw new Error("Provide a preset or style")
  if (code !== null && !/^[a-z0-9]+$/i.test(code)) throw new Error("Invalid preset")
  const preset = resolvePreset(code ?? style!)
  for (const key of Object.keys(presetValues) as PresetKey[]) {
    const value = key === "style" ? style : read(key)
    if (value === null) continue
    if (!isPresetValue(key, value)) throw new Error("Invalid " + key)
    if (code === null || key === "fontHeading" || key === "chartColor") {
      Object.assign(preset, { [key]: value })
    }
  }
  return {
    preset: normalizeCreatePreset(preset),
    pointer: flag("pointer"), rtl: flag("rtl"), only: parseDesignParts(read("only")),
    ...(template && { template }),
    ...(project && { project }), monorepo, item,
    tsx: flag("tsx", true), cssVariables: flag("cssVariables", true),
  }
}

function command(design: ExportDesign, initial: boolean) {
  const code = encodePreset(design.preset)
  if (design.only) return "fictcn apply " + code + " --only " + design.only.join(",")
  const template = design.template
    ? " --template " + design.template + " --name " + (design.project ?? "my-app") + (design.monorepo ? " --monorepo" : "")
    : ""
  const args = outputFlags(design, initial)
  const start = initial ? ["fictcn init" + template, ...args, "--preset "].join(" ") : "fictcn apply "
  return start + code + (design.rtl ? " --rtl" : initial ? "" : " --no-rtl") +
    (design.pointer ? " --pointer" : initial ? "" : " --no-pointer") +
    (!initial && args.length ? " " + args.join(" ") : "") +
    (initial && design.item ? " " + (design.item.block ?? design.item.id) : "")
}

// The portable item installs tokens and local font faces. The CLI command
// also changes class generation, icon choices and direction in fictcn.json.
export function registryBase(input: ExportDesign) {
  const { preset, only, pointer, rtl } = input
  const theme = !only || only.includes("theme")
  const font = !only || only.includes("font")
  const { style, iconLibrary, menuAccent, menuColor, baseColor, fontHeading } = preset
  const design: Design = {
    ...(theme && { menuAccent, menuColor, baseColor, radius: preset.radius, theme: preset.theme, chartColor: preset.chartColor }),
    ...(font && { font: preset.font, fontHeading }),
    ...(!only && { pointer, rtl }),
  }
  const { light, dark, rules } = designSheet(design, THEMES)
  const css: Record<string, Record<string, string>[]> = {}
  for (const [selector, declarations] of rules) (css[selector] ??= []).push(declarations)
  const registryDependencies = font ? ["font-" + preset.font] : []
  if (font && fontHeading !== "inherit" && fontHeading !== preset.font) {
    registryDependencies.push("font-heading-" + fontHeading)
  }
  return {
    $schema: docsOrigin + "/schema/registry-item.json",
    name: ["fict", style, ...(only ?? [])].join("-"),
    extends: "none",
    type: "registry:base",
    ...(theme && {
      config: { menuColor, menuAccent, tailwind: { baseColor }, ...(!only && { style, iconLibrary, rtl }) },
    }),
    ...(!only && { dependencies: RUNTIME_DEPENDENCIES.map(name => name === "cn" ? CN_PACKAGE : name) }),
    registryDependencies,
    cssVars: { light, ...(theme && { dark }) },
    ...(rules.length && { css }),
    meta: { preset: encodePreset(preset), ...(!only ? { pointer, rtl } : { only }) },
    docs: command(input, false),
  }
}

export function initMarkdown(input: ExportDesign) {
  const code = encodePreset(input.preset)
  const url = new URL(docsOrigin + "/create")
  url.searchParams.set("preset", code)
  if (input.rtl) url.searchParams.set("rtl", "true")
  if (input.pointer) url.searchParams.set("pointer", "true")
  if (input.template) url.searchParams.set("template", input.template)
  if (input.project) url.searchParams.set("project", input.project)
  if (input.monorepo) url.searchParams.set("monorepo", "true")
  if (input.item) url.searchParams.set("item", input.item.id)
  if (input.tsx === false) url.searchParams.set("tsx", "false")
  if (input.cssVariables === false) url.searchParams.set("cssVariables", "false")
  const lines = [
    "# Fict shadcn · " + defaultPresets[input.preset.style].title,
    "",
    "[Preview the preset](" + url.href + ") or check the [installation guide](" + docsOrigin + "/docs/installation).",
    "",
  ]
  if (!input.only) lines.push(
    input.template ? "## Create a new project" : "## Initialize a Fict project",
    "", "```sh", command(input, true),
    ...(input.template ? ["cd " + (input.project ?? "my-app"), "pnpm dev"] : []),
    "```", "",
  )
  lines.push(
    "## Update an initialized project", "",
    "Review the proposed file and package changes before applying them.",
    "", "```sh", command(input, false) + " --dry-run", command(input, false),
    ...(!input.only && input.item ? ["fictcn " + itemCommand(input.item)] : []),
    "fictcn doctor", "```", "",
  )
  if (input.only) lines.push("This applies only the selected settings (" + input.only.join(", ") + ").", "")
  else if (input.rtl) lines.push("Follow the [RTL guide](" + docsOrigin + "/docs/rtl) for document direction and portals.", "")
  return lines.join("\n")
}

export function namedPresetFiles() {
  const files = new Map<string, string>()
  for (const name of Object.keys(defaultPresets)) {
    const design = parseExportQuery(new URLSearchParams({ preset: name }))
    files.set(name + ".json", JSON.stringify(registryBase(design), null, 2) + "\n")
    files.set(name + ".md", initMarkdown(design))
  }
  return files
}

export function downloadPreset(design: ExportDesign, scope: string, json: boolean) {
  const input = { ...design, only: parseDesignParts(scope === "all" ? null : scope) }
  const item = registryBase(input)
  const content = json ? JSON.stringify(item, null, 2) + "\n" : initMarkdown(input)
  const type = json ? "application/json" : "text/markdown"
  const url = URL.createObjectURL(new Blob([content], { type: type + ";charset=utf-8" }))
  const anchor = document.createElement("a")
  anchor.download = item.name + (json ? ".json" : ".md")
  anchor.href = url
  document.body.append(anchor)
  try {
    anchor.click()
  } finally {
    anchor.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
