function library<const Name extends string>(name: Name, title: string) {
  const path = `@fictjs/shadcn-icons/${name}` as const
  const packages = ['@fictjs/shadcn-icons']
  if (name === 'hugeicons') packages.push('@hugeicons/core-free-icons')
  return { name, title, packages, import: `import { ICON } from '${path}'`, usage: '<ICON />', export: path } as const
}

/** Every provider exports the same Fict glyph names, including CheckIcon and ChevronDownIcon. */
export const iconLibraries = {
  lucide: library('lucide', 'Lucide'),
  tabler: library('tabler', 'Tabler Icons'),
  hugeicons: library('hugeicons', 'HugeIcons'),
  phosphor: library('phosphor', 'Phosphor Icons'),
  remixicon: library('remixicon', 'Remix Icon'),
}
export type IconLibraries = typeof iconLibraries
export type IconLibraryName = keyof IconLibraries
export type IconLibrary = IconLibraries[IconLibraryName]

export interface ParsedImport {
  moduleSpecifier: string
  namedImports: string[]
}

export interface ParsedUsage {
  componentName: string
  iconAttribute?: string
  attributes: Record<string, string>
}

/** Read declarative templates as data. No module resolution or expression evaluation. */
export function parseImportTemplate(template: string): ParsedImport[] {
  const result: ParsedImport[] = []
  for (const line of template.split('\n')) {
    const match = /^import\s+\{([^}]+)\}\s+from\s+(["'])([^'"]+)\2/.exec(line.trim())
    if (!match) continue
    const names = match[1].split(',').map(name => name.trim()).filter(Boolean)
    if (names.length) result.push({ moduleSpecifier: match[3], namedImports: names })
  }
  return result
}

export function getIconModuleSpecifier(template: string) {
  return parseImportTemplate(template).find(item => item.namedImports.includes('ICON'))?.moduleSpecifier
}

export function parseUsageTemplate(usage: string): ParsedUsage {
  const tag = usage.indexOf('<')
  const end = usage.indexOf('/>', tag)
  const attributes: Record<string, string> = {}
  if (tag < 0 || end < 0) return { componentName: 'ICON', attributes }
  const text = usage.slice(tag + 1, end).trim()
  const componentName = /^[\w$.]+/.exec(text)?.[0]
  if (!componentName) return { componentName: 'ICON', attributes }

  let iconAttribute: string | undefined
  let index = componentName.length
  // Scan each token once, including malformed or unclosed attributes.
  while (index < text.length) {
    if (!/[\w-]/.test(text[index])) { index++; continue }
    const key = index
    while (index < text.length && /[\w-]/.test(text[index])) index++
    const name = text.slice(key, index)
    while (index < text.length && /\s/.test(text[index])) index++
    if (text[index] !== '=') continue
    index++
    while (index < text.length && /\s/.test(text[index])) index++
    const start = index
    const first = text[index]
    if (first !== '{' && first !== '"' && first !== "'") continue
    let depth = 0
    let quote = ''
    do {
      const char = text[index++]
      if (quote) {
        if (char === '\\') index++
        else if (char === quote) quote = ''
      } else if (char === '"' || char === "'" || char === '`') quote = char
      else if (char === '{') depth++
      else if (char === '}') depth--
    } while (index < text.length && (quote || depth))
    if (depth || quote) break
    const value = text.slice(start, index)
    if (value === '{ICON}') iconAttribute = name
    else if (name !== '__proto__') attributes[name] = value
  }
  return { componentName, iconAttribute, attributes }
}
