import { registryItemCssSchema, registryItemCssVarsSchema, type CssValue } from './schema'

function variable(key: string) {
  const name = key.replace(/^--/, '')
  if (!/^[\w-]+$/.test(name)) throw new Error('Invalid registry CSS variable: ' + key)
  return name === 'sidebar-background' ? 'sidebar' : name
}

function rule(key: string, value: CssValue, indent = ''): string {
  if (Array.isArray(value)) return value.map(child => rule(key, child, indent)).join('\n')
  const inner = indent + '  '
  const directive = key.startsWith('@')
  if (directive) {
    const plugin = /^@plugin ([\w@./-]+)$/.exec(key)
    if (plugin) key = '@plugin ' + JSON.stringify(plugin[1])
    if (!value || !Object.keys(value).length) return indent + key + ';'
  }
  if (typeof value === 'string') {
    if (directive || !indent) return indent + key + ' { ' + value + ' }'
    return indent + key + ': ' + value + ';'
  }
  const lines = Object.entries(value).map(([name, child]) => rule(name, child, inner))
  return [indent + key + ' {', ...lines, indent + '}'].join('\n')
}

const channels = /^-?[\d.]+(?:deg)?\s+[\d.]+%\s+[\d.]+%(?:\s*\/\s*[\d.]+%?)?$/
const color = /^(?:#|(?:oklch|oklab|lab|lch|color|color-mix|hsl|rgb|rgba|hsla|hwb)\(|var\(--color-)/
const radiusScale = { sm: 0.6, md: 0.8, lg: 1, xl: 1.4, '2xl': 1.8, '3xl': 2.2, '4xl': 2.6 }

// A separate imported sheet lets update and remove track third-party CSS with
// the same hashes as source files and leaves hand-written project rules alone.
export function renderRegistryCss(item: { cssVars?: unknown; css?: unknown }) {
  const vars = registryItemCssVarsSchema.parse(item.cssVars ?? {})
  const css = registryItemCssSchema.parse(item.css ?? {})
  const theme: Record<string, string> = {}
  const prelude: string[] = []
  const sections: string[] = []
  for (const mode of ['light', 'dark'] as const) {
    const declarations: Record<string, string> = {}
    const inputs = new Map(Object.entries(vars[mode] ?? {}).map(([key, value]) => [variable(key), value]))
    for (const [name, value] of inputs) {
      const token = '--' + name
      const asHsl = channels.test(value.trim())
      const standalone = /^(?:chart-|sidebar)/.test(name)
      declarations[token] = asHsl && standalone ? 'hsl(' + value + ')' : value
      // A Fict design may provide both HSL channels and the exact v4 color.
      // Retain that pair regardless of key order and avoid a second prefix.
      if (name.startsWith('fictcn-') && inputs.has(name.slice(7))) continue
      if (inputs.has('fictcn-' + name)) {
        theme['--color-' + name] = 'var(--fictcn-' + name + ')'
      } else if (name === 'radius') {
        for (const [key, scale] of Object.entries(radiusScale)) {
          theme['--radius-' + key] = scale === 1 ? 'var(--radius)' : 'calc(var(--radius) * ' + scale + ')'
        }
      } else if (asHsl || color.test(value.trim()) || standalone) {
        // The default Fict stylesheet supports legacy HSL channel tokens and
        // full Tailwind 4 colors via --fictcn-*. Charts use SVG presentation attributes.
        if (!standalone) declarations['--fictcn-' + name] = asHsl ? 'hsl(var(' + token + '))' : 'var(' + token + ')'
        theme['--color-' + name] = standalone ? 'var(' + token + ')' : 'var(--fictcn-' + name + ')'
      } else {
        theme[token] = 'var(' + token + ')'
      }
    }
    if (Object.keys(declarations).length) sections.push(rule(mode === 'light' ? ':root' : '.dark', declarations))
  }
  for (const [key, value] of Object.entries(vars.theme ?? {})) theme['--' + variable(key)] = value
  if (Object.keys(theme).length) sections.unshift(rule('@theme inline', theme))
  for (const [key, value] of Object.entries(css)) {
    const first = key.startsWith('@import ') || (key.startsWith('@layer ') && !Object.keys(value).length)
    if (key.startsWith('@import ') && typeof value === 'string' && !value) prelude.push(key + ';')
    else (first ? prelude : sections).push(rule(key, value))
  }
  return [...prelude, ...sections].join('\n\n')
}
