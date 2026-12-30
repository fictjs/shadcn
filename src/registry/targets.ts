import { RegistryItemNotFoundError } from '../../packages/registry/src/errors'
import type { FictcnLock } from '../core/types'
import { resolveEntryKinds, type RegistryCatalogKind, type RegistryDataset } from './source'
import type { RegistryEntry } from './types'

export interface TargetEntry {
  kind: RegistryCatalogKind
  entry: RegistryEntry
}

// Include the full graph in the same order for add, view, diff and update.
// Kits can combine components, pages, themes and even other bundles.
export function resolveTargetEntries(
  lock: FictcnLock,
  names: string[] | undefined,
  registry: RegistryDataset,
  only?: RegistryCatalogKind,
): TargetEntry[] {
  const result: TargetEntry[] = []
  const visited = new Set<string>()
  const visiting = new Set<string>()

  function visit(name: string, kind: RegistryCatalogKind) {
    const key = kind + ':' + name
    if (visited.has(key)) return
    if (visiting.has(key)) throw new Error(`Circular registry ${kind} dependency detected: ${name}`)
    const entry = registry[`${kind}s`][name]
    if (!entry) throw new Error(`Unknown registry ${kind}: ${name}`)
    visiting.add(key)
    for (const dependency of entry.registryDependencies) visitByName(dependency)
    visiting.delete(key)
    visited.add(key)
    result.push({ kind, entry })
  }

  function visitByName(name: string) {
    const kinds = resolveEntryKinds(registry, name)
    if (!kinds.length) throw new RegistryItemNotFoundError(name)
    for (const kind of kinds) visit(name, kind)
  }

  if (names?.length) {
    for (const name of names) {
      if (only) visit(name, only)
      else visitByName(name)
    }
  } else {
    for (const kind of ['component', 'block', 'theme'] as const) {
      for (const name of Object.keys(lock[`${kind}s`]).sort((a, b) => a.localeCompare(b))) visit(name, kind)
    }
  }
  return result
}
