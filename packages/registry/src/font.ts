import { registryItemFontSchema } from './schema'

const roots = new Set(['--font-sans', '--font-serif', '--font-mono'])
const headings = ':where(h1, h2, h3, h4, h5, h6, .cn-font-heading, [data-slot$="-title"])'

// Fict uses local Fontsource CSS in both CSR and SSR builds. A Google import
// name describes the family, never a JS import or an external network request.
export function renderRegistryFont(name: string, input: unknown) {
  const font = registryItemFontSchema.parse(input)
  const { family, variable } = font
  const dependency = font.dependency ?? '@fontsource-variable/' + name.replace(/^font-(?:heading-)?/, '')
  if (!/^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/i.test(dependency)) {
    throw new Error('Invalid registry font dependency.')
  }
  if (!/^--font-[\w-]+$/.test(variable) || /[{};\r\n]/.test(family)) {
    throw new Error('Invalid registry font family or variable.')
  }
  const selector = font.selector ?? (roots.has(variable) ? 'html' : variable === '--font-heading' ? headings : undefined)
  if (selector && /[{};@\r\n]/.test(selector)) throw new Error('Invalid registry font selector.')
  const css = [
    `@import "${dependency}";`,
    `@theme inline {\n  ${variable}: var(${variable});\n}`,
    `:root {\n  ${variable}: ${family};\n}`,
    selector && `${selector} {\n  font-family: var(${variable});\n}`,
  ].filter(Boolean).join('\n\n')
  return { font, dependency, css }
}
