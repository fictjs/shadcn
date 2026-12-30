import catalog from './catalog.json'
import rules from './classes.json'

// Keep the declaration file independent of the complete per-part utility map.
export type StyleName = 'vega' | 'nova' | 'maia' | 'lyra' | 'mira' | 'luma' | 'sera' | 'rhea'
export interface ComponentStyle {
  readonly name: StyleName
  readonly title: string
  readonly description: string
}

export const styles: readonly ComponentStyle[] = catalog as ComponentStyle[]

export function isStyle(name: unknown): name is StyleName {
  return typeof name === 'string' && Object.hasOwn(rules, name)
}

export type StyleMap = Readonly<Partial<Record<`cn-${string}`, string>>>

export function getStyleMap(name: StyleName): StyleMap {
  if (!isStyle(name)) throw new Error(`Unknown component style: ${String(name)}`)
  return rules[name]
}

/** Expand class markers before Tailwind scans a component, preserving unrelated utilities. */
export function resolveStyleClasses(classes: string, style: StyleName | StyleMap): string {
  const map = typeof style === 'string' ? getStyleMap(style) : style
  return classes.replace(/\S+/g, value => {
    if (!value.startsWith('cn-') || !Object.hasOwn(map, value)) return value
    return map[value as keyof StyleMap] ?? value
  })
}
