import { DEFAULT_CONFIG } from './core/constants'
import { getBlocksDir, getComponentsRoot, getExamplesDir, getThemesDir } from './core/layout'
import { isComponentStyle } from './core/styles'
import type { FictcnConfig } from './core/types'
import { builtinLibrary } from './registry/builtin'
import { getBuiltinExample } from './registry/examples'
import { renderRegistryManifest } from './registry/manifest'
import {
  RegistryItemNotFoundError, RegistryValidationError, isBuiltinNamespace, parseRegistryName, registryItemSchema,
  type Config, type RegistryItem,
} from './registry-api'

/** @deprecated Use resolveRegistryItems to resolve and merge complete manifests. */
export async function resolveTree<T extends Pick<RegistryItem, 'name' | 'registryDependencies'>>(
  index: readonly T[], names: readonly string[],
): Promise<T[]> {
  const entries = new Map<string, T>()
  for (const entry of index) if (!entries.has(entry.name)) entries.set(entry.name, entry)
  // Match the original parent-first order, without recurring on cyclic input.
  const pending = [...names].reverse()
  const tree: T[] = []
  while (pending.length) {
    const name = pending.pop()!
    const entry = entries.get(name)
    if (!entry) continue
    entries.delete(name)
    tree.push(entry)
    const deps = entry.registryDependencies ?? []
    for (let i = deps.length - 1; i >= 0; i--) pending.push(deps[i])
  }
  return tree
}

/** @deprecated Use getRegistryItems for project settings and custom registries. */
export async function fetchTree(style: string, tree: readonly Pick<RegistryItem, 'name'>[]): Promise<RegistryItem[]> {
  const selected = ['default', 'new-york', 'new-york-v4'].includes(style)
    ? DEFAULT_CONFIG.style : style.replace(/^(?:base|radix)-/, '')
  if (!isComponentStyle(selected)) throw new RegistryValidationError('Unknown component style: ' + style)
  return tree.map(({ name }) => {
    const parsed = parseRegistryName(name)
    const key = parsed && isBuiltinNamespace(parsed.namespace) ? parsed.name : name
    const entry = builtinLibrary[key] ?? getBuiltinExample(key)
    if (!entry) throw new RegistryItemNotFoundError(name)
    return registryItemSchema.parse(renderRegistryManifest(entry, { ...DEFAULT_CONFIG, style: selected }))
  })
}

/** @deprecated Use the individual file targets from resolveRegistryItems for installation. */
export async function getItemTargetPath(
  config: Pick<Config, 'resolvedPaths'> | FictcnConfig, item: Pick<RegistryItem, 'type'>, override?: string,
) {
  if (override) return override
  if ('resolvedPaths' in config) {
    return item.type === 'registry:ui' ? config.resolvedPaths.ui ?? config.resolvedPaths.components : null
  }
  switch (item.type) {
    case 'registry:ui': return config.componentsDir
    case 'registry:lib': return config.libDir
    case 'registry:hook': return config.libDir + '/hooks'
    case 'registry:component': return getComponentsRoot(config)
    case 'registry:block': return getBlocksDir(config)
    case 'registry:example': return getExamplesDir(config)
    case 'registry:theme':
    case 'registry:style': return getThemesDir(config)
    default: return null
  }
}
