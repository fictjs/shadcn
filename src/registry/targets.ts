import type { FictcnLock } from '../core/types'
import {
  resolveBlockGraph,
  resolveComponentGraph,
  resolveEntryKinds,
  type RegistryCatalogKind,
  type RegistryDataset,
} from './source'
import type { RegistryEntry } from './types'

export interface TargetEntry {
  kind: RegistryCatalogKind
  entry: RegistryEntry
}

export function blockComponentNames(registry: RegistryDataset, blocks: RegistryEntry[]): string[] {
  const names = blocks.flatMap(block => block.registryDependencies).filter(name => registry.components[name])
  return [...new Set(names)].sort((a, b) => a.localeCompare(b))
}

// Diff must preview the same files as update, including dependencies added since installation.
export function resolveTargetEntries(
  lock: FictcnLock,
  names: string[] | undefined,
  registry: RegistryDataset,
): TargetEntry[] {
  const selected: Record<RegistryCatalogKind, string[]> = { component: [], block: [], theme: [] }
  if (names?.length) {
    for (const name of new Set(names)) {
      const kinds = resolveEntryKinds(registry, name)
      if (!kinds.length) throw new Error(`Unknown registry entry: ${name}`)
      for (const kind of kinds) selected[kind].push(name)
    }
  } else {
    selected.component = Object.keys(lock.components).sort((a, b) => a.localeCompare(b))
    selected.block = Object.keys(lock.blocks).sort((a, b) => a.localeCompare(b))
    selected.theme = Object.keys(lock.themes).sort((a, b) => a.localeCompare(b))
  }

  const blocks = resolveBlockGraph(registry, selected.block)
  const components = resolveComponentGraph(registry, [...selected.component, ...blockComponentNames(registry, blocks)])
  const targets: TargetEntry[] = []
  for (const entry of components) targets.push({ kind: 'component', entry })
  for (const entry of blocks) targets.push({ kind: 'block', entry })
  for (const name of selected.theme) {
    const entry = registry.themes[name]
    if (!entry) throw new Error(`Unknown registry theme: ${name}`)
    targets.push({ kind: 'theme', entry })
  }
  return targets
}
