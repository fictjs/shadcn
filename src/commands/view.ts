import { loadConfig } from '../core/config'
import { DEFAULT_LOCK } from '../core/constants'
import { findProjectRoot } from '../core/project'
import { renderRegistryManifest } from '../registry/manifest'
import { loadRegistryDataset, type RegistrySourceOptions } from '../registry/source'
import { resolveTargetEntries } from '../registry/targets'

export interface ViewOptions extends RegistrySourceOptions {
  items: string[]
  dependencies?: boolean
}

export async function runView(options: ViewOptions) {
  if (!options.items.length) throw new Error('Provide a registry item to view.')
  const cwd = options.cwd ?? process.cwd()
  const project = await findProjectRoot(cwd).catch(() => cwd)
  const config = await loadConfig(project)
  const registry = await loadRegistryDataset({
    cwd: project, registry: options.registry ?? config.registry, requireFiles: true, names: options.items,
  })
  const resolved = resolveTargetEntries(DEFAULT_LOCK, options.items, registry)
  const targets = options.dependencies ? resolved
    : [...new Set(options.items)].flatMap(name => resolved.filter(target => target.entry.name === name))
  return targets.map(({ entry }) => renderRegistryManifest(entry, config))
}
