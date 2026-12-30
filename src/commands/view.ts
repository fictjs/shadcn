import { parseGitHubRegistry, gitHubItemAddress } from '../../packages/registry/src/github'
import { registryDestinations } from '../registry/destinations'
import { loadConfig, loadLock } from '../core/config'
import { DEFAULT_LOCK } from '../core/constants'
import { findProjectRoot } from '../core/project'
import { renderRegistryManifest } from '../registry/manifest'
import { loadRegistryDataset, type RegistrySourceOptions } from '../registry/source'
import { resolveTargetEntries } from '../registry/targets'

export interface ViewOptions extends RegistrySourceOptions {
  items: string[]
  dependencies?: boolean
  namedOnly?: boolean
}

export async function runView(options: ViewOptions) {
  if (!options.items.length) throw new Error('Provide a registry item to view.')
  const cwd = options.cwd ?? process.cwd()
  const project = await findProjectRoot(cwd).catch(() => cwd)
  const config = options.config ?? await loadConfig(project)
  const source = options.registry ?? config.registry
  const github = parseGitHubRegistry(source)
  const items = options.items.map(item => github ? gitHubItemAddress(github, item)
    : source.startsWith('@') && !item.startsWith('@') ? source + '/' + item : item)
  const registry = await loadRegistryDataset({
    cwd: project, registry: github ? 'builtin' : source, config, useCache: options.useCache,
    requireFiles: true, namedOnly: options.namedOnly, names: items,
  })
  const requested = registry.requestedNames ?? items
  const resolved = resolveTargetEntries(DEFAULT_LOCK, requested, registry)
  const targets = options.dependencies ? resolved
    : [...new Set(requested)].flatMap(name => resolved.filter(target => target.entry.name === name))
  const destinations = await registryDestinations(config, await loadLock(project), { root: project, targets: resolved })
  return targets.map(({ entry }) => renderRegistryManifest(entry, config, destinations))
}
