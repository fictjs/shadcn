import { twMerge } from 'cn'
import postcss from 'postcss'
import selectors from 'postcss-selector-parser'
import { rewriteClassLiterals } from '../packages/registry/src/classes'
import menu from '../packages/styles/src/menu.json'
import type { PresetConfig } from '../packages/styles/src/preset'
import type { StyleMap } from '../packages/styles/src'

export { transformRender } from './core/render-transform'
export { transformIcons } from './core/icon-transform'
export type { StyleMap } from '../packages/styles/src'
export { transformJsx, transformRegistryImports, applyRtlMapping, transformDirection } from '../packages/registry/src/transform'

/** Collect direct @apply rules for the last cn-* class in each selector. */
export function createStyleMap(input: string): Record<`cn-${string}`, string> {
  const result: Record<`cn-${string}`, string> = {}
  postcss.parse(input).walkRules(rule => {
    const classes = rule.nodes.flatMap(node =>
      node.type === 'atrule' && node.name === 'apply' ? [node.params.trim()] : [],
    ).filter(Boolean).join(' ')
    if (!classes) return
    const root = selectors().astSync(rule.selector)
    root.each(selector => {
      let name: `cn-${string}` | undefined
      selector.walkClasses(node => {
        if (node.value.startsWith('cn-')) name = node.value as `cn-${string}`
      })
      if (name) result[name] = result[name] ? classes + ' ' + result[name] : classes
    })
  })
  return result
}

const reserved = new Set(['cn-menu-target', 'cn-menu-translucent', 'cn-logical-sides', 'cn-rtl-flip', 'cn-font-heading'])

/** Expand markers before local overrides, preserving labels, comments and expressions. */
export function transformStyle(source: string, { styleMap, file = 'source.tsx' }: { styleMap: StyleMap; file?: string }): string {
  if (!source.includes('cn-')) return source
  return rewriteClassLiterals(source, file, classes => {
    if (!classes.includes('cn-')) return classes
    const defaults: string[] = []
    const rest: string[] = []
    for (const token of classes.split(/\s+/)) {
      if (!token.startsWith('cn-') || reserved.has(token)) rest.push(token)
      else if (Object.hasOwn(styleMap, token)) defaults.push(styleMap[token as keyof StyleMap] ?? '')
    }
    return twMerge(defaults, rest)
  })
}

function replaceClasses(source: string, file: string, tokens: Record<string, string>) {
  return rewriteClassLiterals(source, file, value => {
    const classes = value.split(/\s+/)
    if (!classes.some(token => Object.hasOwn(tokens, token))) return value
    return twMerge(classes.map(token => Object.hasOwn(tokens, token) ? tokens[token] : token))
  })
}

export function transformFont(source: string, { supportedFontMarkers = [], file = 'source.tsx' }: {
  supportedFontMarkers?: readonly string[]
  file?: string
} = {}) {
  return replaceClasses(source, file, {
    'cn-font-heading': supportedFontMarkers.includes('cn-font-heading') ? 'font-heading' : '',
  })
}

export function transformMenu(source: string, { menuColor = 'default', file = 'source.tsx' }: {
  menuColor?: PresetConfig['menuColor']
  file?: string
} = {}) {
  return replaceClasses(source, file, {
    'cn-menu-target': menuColor.startsWith('inverted') ? 'dark' : '',
    'cn-menu-translucent': menuColor.endsWith('translucent') ? menu.translucent : '',
  })
}
