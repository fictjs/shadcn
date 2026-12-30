import {
  defaultPresets, encodePreset, fonts, isPresetValue, presetValues, resolvePreset, shufflePresets,
  type PresetConfig, type PresetKey,
} from "../../../packages/styles/src/preset"

export interface CreateDesign {
  preset: PresetConfig | null
  rtl: boolean
  pointer: boolean
}

const labels = {
  style: "Component style",
  baseColor: "Base color",
  theme: "Theme color",
  chartColor: "Chart color",
  iconLibrary: "Icon library",
  font: "Body font",
  fontHeading: "Heading font",
  radius: "Radius",
  menuAccent: "Menu accent",
  menuColor: "Menu color",
} satisfies Record<PresetKey, string>

const titles = new Map<string, string>([
  ...fonts.map(font => [font.name, font.title] as const),
  ["hugeicons", "Hugeicons"], ["remixicon", "Remix Icon"], ["inherit", "Same as body"],
])
const title = (value: string) => titles.get(value) ?? value.replace(/-/g, " ").replace(/^\w/, c => c.toUpperCase())

export const designFields = (Object.keys(labels) as PresetKey[]).map(key => ({
  key,
  label: labels[key],
  options: presetValues[key].filter(value => value !== "gray").map(value => ({ value, title: title(value) })),
}))

export const namedPresets = Object.entries(defaultPresets).map(([name, preset]) => ({
  name, title: preset.title, description: preset.description, code: encodePreset(preset),
}))

export function validChoice(preset: PresetConfig, key: PresetKey, value: string): boolean {
  if (key === "theme" || key === "chartColor") {
    return value === preset.baseColor || !isPresetValue("baseColor", value)
  }
  if (key === "menuAccent" && value === "bold") return !preset.menuColor.endsWith("translucent")
  if (key === "fontHeading") return value !== preset.font
  return true
}

// Keep the wire codec lossless while limiting the editor to supported v4
// palette combinations and an explicit "same as body" heading choice.
export function normalizeCreatePreset(input: PresetConfig): PresetConfig {
  const next = { ...input }
  if (next.baseColor === "gray") next.baseColor = "neutral"
  if (!validChoice(next, "theme", next.theme)) next.theme = next.baseColor
  if (!validChoice(next, "chartColor", next.chartColor)) next.chartColor = next.baseColor
  if (!validChoice(next, "menuAccent", next.menuAccent)) next.menuAccent = "subtle"
  if (!validChoice(next, "fontHeading", next.fontHeading)) next.fontHeading = "inherit"
  return next
}

export function shuffleCandidates(current: CreateDesign, locked: ReadonlySet<string>) {
  const previous = current.preset
  const code = previous && encodePreset(previous)
  return shufflePresets.flatMap(value => {
    const changes = resolvePreset(value)
    if (previous) {
      for (const { key } of designFields) {
        if (locked.has(key)) Object.assign(changes, { [key]: previous[key] })
      }
      // Retain a dependent field's parent if the new combination would discard a lock.
      if (locked.has("theme") && !validChoice(changes, "theme", changes.theme) ||
          locked.has("chartColor") && !validChoice(changes, "chartColor", changes.chartColor)) {
        changes.baseColor = previous.baseColor
      }
      if (locked.has("menuAccent") && !validChoice(changes, "menuAccent", changes.menuAccent)) {
        changes.menuColor = previous.menuColor
      }
      if (locked.has("fontHeading") && !validChoice(changes, "fontHeading", changes.fontHeading)) {
        changes.font = previous.font
      }
    }
    const next = normalizeCreatePreset(changes)
    return encodePreset(next) === code ? [] : [next]
  })
}

export function shuffleDesign(current: CreateDesign, locked: ReadonlySet<string>): CreateDesign {
  const candidates = shuffleCandidates(current, locked)
  return !candidates.length ? current : { ...current, preset: candidates[Math.floor(Math.random() * candidates.length)] }
}

export function readCreateDesign(query: URLSearchParams): CreateDesign {
  const code = query.get("preset")
  if (code === "random") {
    return shuffleDesign({ preset: null, rtl: query.get("rtl") === "true", pointer: query.get("pointer") === "true" }, new Set())
  }
  if (code) {
    try {
      const preset = normalizeCreatePreset(resolvePreset("https://fictjs.github.io/shadcn/create?" + query))
      return { preset, rtl: query.get("rtl") === "true", pointer: query.get("pointer") === "true" }
    } catch {
      // Ignore malformed shared settings and keep the original Fict defaults.
    }
  }
  return { preset: null, rtl: false, pointer: false }
}

export function writeCreateDesign(query: URLSearchParams, design: CreateDesign) {
  query.delete("fontHeading")
  query.delete("chartColor")
  if (design.preset) {
    query.set("preset", encodePreset(design.preset))
    query.delete("font")
    query.delete("theme")
  } else {
    query.delete("preset")
  }
  for (const key of ["rtl", "pointer"] as const) {
    if (design.preset && design[key]) query.set(key, "true")
    else query.delete(key)
  }
}

export function changesFromControl(current: CreateDesign, target: EventTarget | null): CreateDesign | null {
  if (target instanceof HTMLSelectElement) {
    if (target.hasAttribute("data-create-preset")) {
      const name = target.value
      if (!name) return { preset: null, rtl: false, pointer: false }
      return namedPresets.some(preset => preset.name === name) ? { ...current, preset: resolvePreset(name) } : null
    }
    const field = designFields.find(item => item.key === target.dataset.designKey)
    if (field && current.preset && isPresetValue(field.key, target.value)) {
      return { ...current, preset: normalizeCreatePreset({ ...current.preset, [field.key]: target.value }) }
    }
  }
  if (target instanceof HTMLInputElement && current.preset) {
    const flag = target.dataset.designFlag
    if (flag === "rtl" || flag === "pointer") return { ...current, [flag]: target.checked }
  }
  return null
}

export function showCreateDesign(panel: HTMLElement, design: CreateDesign) {
  const enabled = Boolean(design.preset)
  const code = design.preset ? encodePreset(design.preset) : ""
  const picker = panel.querySelector<HTMLSelectElement>("[data-create-preset]")
  if (picker) {
    const preset = namedPresets.find(item => item.code === code)
    picker.value = enabled ? preset?.name ?? "custom" : ""
  }
  panel.querySelectorAll<HTMLElement>('[data-setting="font"], [data-setting="theme"], [data-classic-description]')
    .forEach(group => { group.hidden = enabled })
  const controls = panel.querySelector<HTMLElement>("[data-design-editor]")
  if (!controls) return
  controls.hidden = !enabled
  if (!design.preset) return
  for (const { key } of designFields) {
    const control = controls.querySelector<HTMLSelectElement>(`[data-design-key="${key}"]`)
    if (!control) continue
    for (const option of Array.from(control.options)) option.disabled = !validChoice(design.preset, key, option.value)
    control.value = design.preset[key]
  }
  for (const key of ["rtl", "pointer"] as const) {
    const input = controls.querySelector<HTMLInputElement>(`[data-design-flag="${key}"]`)
    if (input) input.checked = design[key]
  }
  const output = controls.querySelector("output")
  if (output && output.textContent !== code) {
    output.textContent = code
    controls.querySelector("[data-copy-preset]")?.removeAttribute("data-copied")
  }
}

export function previewKey(design: CreateDesign) {
  const { preset } = design
  return preset ? [preset.style, preset.iconLibrary, design.rtl].join("-") : ""
}

export function configurePreview(frame: HTMLIFrameElement, design: CreateDesign, theme: string, font: string) {
  frame.dataset.designKey = previewKey(design)
  frame.dataset.theme = design.preset ? "" : theme
  frame.dataset.font = design.preset?.font ?? font
  frame.dataset.preset = design.preset ? encodePreset(design.preset) : ""
  frame.dataset.rtl = String(design.rtl)
  frame.dataset.pointer = String(design.pointer)
}
