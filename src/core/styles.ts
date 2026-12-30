import { readFileSync } from 'node:fs'
import path from 'node:path'

import catalog from '../../packages/styles/src/catalog.json'
import type { StyleName, StyleMap } from '../../packages/styles/src'
import type { FictcnStyle } from './types'

export const componentStyles = catalog as { name: StyleName; title: string; description: string }[]

export function isComponentStyle(value: unknown): value is FictcnStyle {
  return value === 'tailwind-css-vars' || componentStyles.some(style => style.name === value)
}

const cache = new Map<StyleName, StyleMap>()

function styleMap(style: StyleName): StyleMap {
  const existing = cache.get(style)
  if (existing) return existing
  if (!isComponentStyle(style)) throw new Error(`Unknown component style: ${style}`)
  // Tests read the checked-in snapshot. The packaged CLI loads only the
  // selected preset, outside the bundles used for ordinary list/add calls.
  const directory = path.basename(__dirname)
  const map: StyleMap = directory === 'core'
    ? JSON.parse(readFileSync(path.resolve(__dirname, '../../packages/styles/src/classes.json'), 'utf8'))[style]
    : JSON.parse(readFileSync(path.resolve(__dirname, directory === 'bin' ? '../styles' : 'styles', style + '.json'), 'utf8'))
  cache.set(style, map)
  return map
}

// A style group is a separate literal starting with its cn-* marker. The
// remaining utilities in that literal are the original Fict defaults. Keep
// structural classes and consumer overrides in their own cn() arguments.
export function renderStyleGroups(source: string, style: FictcnStyle): string {
  if (style === 'tailwind-css-vars' || !source.includes('cn-')) return source
  const map = styleMap(style)
  return source.replace(/(["'])(cn-[\w-]+)(?: [^"'\\\r\n]*)?\1/g, (original, _quote, key: keyof StyleMap) => {
    const classes = map[key]
    return classes === undefined ? original : JSON.stringify(classes)
  })
}
