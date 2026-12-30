import { fonts, isPresetValue, presetValues, radii, resolvePreset, type PresetConfig, type PresetKey } from './preset'

export type Design = Partial<Omit<PresetConfig, 'style'>> & { rtl?: boolean; pointer?: boolean }
export interface DesignOptions extends Design {
  preset?: string
  style?: PresetConfig['style'] | 'tailwind-css-vars'
}

export const designKeys = Object.keys(presetValues).filter(key => key !== 'style') as Exclude<PresetKey, 'style'>[]
export const designFlags = ['rtl', 'pointer'] as const

export type DesignPart = 'font' | 'theme'

export function parseDesignParts(only?: string | null): DesignPart[] | undefined {
  if (only == null) return undefined
  const parts = only.split(',').map(token => token.trim().toLowerCase().replace(/^fonts$/, 'font')).filter(Boolean)
  if (!parts.length || !parts.every(part => part === 'font' || part === 'theme')) {
    throw new Error('Use --only theme, --only font or --only theme,font.')
  }
  return [...new Set(parts)]
}

export function validateDesign(input: unknown): asserts input is Design {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected a design object.')
  for (const [key, value] of Object.entries(input)) {
    if (key === 'rtl' || key === 'pointer') {
      if (typeof value === 'boolean') continue
    } else if (key !== 'style' && isPresetValue(key as PresetKey, value)) continue
    throw new Error(`Invalid design option: ${key}`)
  }
}

export function configureDesign(current: { style: NonNullable<DesignOptions['style']>; design?: Design }, options: DesignOptions) {
  const selection = options.preset !== undefined ? resolvePreset(options.preset) : undefined
  const style = options.style ?? selection?.style ?? current.style
  if (style !== 'tailwind-css-vars' && !isPresetValue('style', style)) throw new Error(`Unknown component style: ${style}`)
  const design: Design = { ...current.design }
  if (options.preset && /^https?:\/\//i.test(options.preset)) {
    const params = new URL(options.preset).searchParams
    for (const flag of designFlags) {
      const value = params.get(flag)
      if (value === 'true' || value === 'false') design[flag] = value === 'true'
    }
  }
  for (const key of [...designKeys, ...designFlags]) {
    const value = options[key] ?? (key === 'rtl' || key === 'pointer' ? undefined : selection?.[key])
    if (value !== undefined) Object.assign(design, { [key]: value })
  }
  validateDesign(design)
  return Object.keys(design).length ? { style, design } : { style }
}

export function designFonts(design: Design) {
  return fonts.filter(item => item.name === design.font || item.name === design.fontHeading)
}

type Colors = Record<'light' | 'dark', Record<string, string>>
interface Palette {
  name: string
  cssVars: Colors
  fallback: Colors
}

const menuSelector = ':where([data-slot=select-content], [data-slot=combobox-content], [data-slot=dropdown-menu-content], [data-slot=dropdown-menu-sub-content], [data-slot=context-menu-content], [data-slot=context-menu-sub-content], [data-slot=menubar-content], [data-slot=menubar-sub-content])'

/** Keep legacy HSL channels and full-color variables in sync, including inside portalled menus. */
export function designVariables(design: Design, themes: readonly Palette[], mode: keyof Colors): Record<string, string> {
  // The v4 catalog has no gray palette. Fall back to neutral for legacy codes.
  const palette = (name?: string) => themes.find(item => item.name === (name === 'gray' ? 'neutral' : name))
  const base = palette(design.baseColor)
  const accent = palette(design.theme)
  const chart = palette(design.chartColor)
  const raw = { ...base?.cssVars[mode], ...accent?.cssVars[mode] }
  const hsl = { ...base?.fallback[mode], ...accent?.fallback[mode] }
  const result: Record<string, string> = {}
  for (const [name, color] of Object.entries(raw)) {
    if (/^(?:chart-|sidebar|radius)/.test(name)) result['--' + name] = color
    else {
      if (hsl[name]) result['--' + name] = hsl[name]
      result['--fictcn-' + name] = color
    }
  }
  for (let i = 1; i <= 5; i++) {
    const key = 'chart-' + i
    if (chart?.cssVars[mode][key]) result['--' + key] = chart.cssVars[mode][key]
  }
  if (design.menuAccent === 'bold') {
    for (const suffix of ['', '-foreground']) {
      result['--accent' + suffix] = 'var(--primary' + suffix + ')'
      result['--fictcn-accent' + suffix] = `var(--fictcn-primary${suffix}, hsl(var(--primary${suffix})))`
    }
  }
  const radius = radii.find(item => item.name === design.radius)?.value
  if (radius) result['--radius'] = radius
  return result
}

function declarations(selector: string, values: Record<string, string>) {
  if (!Object.keys(values).length) return ''
  return selector + ' {\n' + Object.entries(values).map(([key, value]) => `  ${key}: ${value};`).join('\n') + '\n}'
}

export const radiusScale = {
  sm: 0.6, md: 0.8, lg: 1, xl: 1.4, '2xl': 1.8, '3xl': 2.2, '4xl': 2.6,
} as const

export function designSheet(design: Design, themes: readonly Palette[]) {
  validateDesign(design)
  const light = designVariables(design, themes, 'light')
  const dark = designVariables(design, themes, 'dark')
  const body = fonts.find(item => item.name === design.font)
  const heading = fonts.find(item => item.name === design.fontHeading)
  if (body) {
    light['--font-sans'] = body.family
    light['--font-' + body.type] = body.family
  }
  if (heading || body) light['--font-heading'] = heading?.family ?? body!.family
  const rules: [string, Record<string, string>][] = []
  if (body) rules.push(['body', { 'font-family': body.family }])
  if (heading || body) {
    rules.push([':where(h1, h2, h3, h4, h5, h6, .cn-font-heading, [data-slot$="-title"])', { 'font-family': 'var(--font-heading)' }])
  }
  if (design.pointer) rules.push(['button:not(:disabled), [role="button"]:not(:disabled)', { cursor: 'pointer' }])
  if (design.rtl) rules.push([':root:not([dir])', { direction: 'rtl' }])
  if (design.menuColor?.startsWith('inverted')) {
    // Upstream applies the dark palette to inverted surfaces, including in a dark document.
    const colors = designVariables({ ...design, baseColor: design.baseColor ?? 'neutral' }, themes, 'dark')
    rules.push([menuSelector, Object.fromEntries(
      Object.entries(colors).filter(([key]) => /^--(?:fictcn-)?(?:popover|background|foreground|border|accent|muted|primary|ring|input|destructive|secondary)/.test(key)),
    )])
  }
  if (design.menuColor?.endsWith('translucent')) {
    rules.push([menuSelector, {
      'background-color': 'color-mix(in oklab, var(--fictcn-popover, hsl(var(--popover))) 70%, transparent)',
      'backdrop-filter': 'blur(40px) saturate(1.5)',
    }])
  }
  return { light, dark, rules }
}

// Preserve the original byte layout: the CLI checks these sections before
// replacing them so a formatting change can look like an edit by the user.
export function designCss(design: Design, themes: readonly Palette[]): string {
  const { light, dark, rules } = designSheet(design, themes)
  const sections = [declarations(':root', light), declarations('.dark', dark)]
  for (const [selector, values] of rules) {
    if (selector === menuSelector) {
      sections.push(declarations(selector, values))
    } else {
      const body = Object.entries(values).map(([key, value]) => `${key}: ${value};`).join(' ')
      sections.push(`${selector} { ${body} }`)
    }
  }
  return sections.filter(Boolean).join('\n\n')
}
