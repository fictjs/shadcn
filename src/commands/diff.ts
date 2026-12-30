import { createPatch } from 'diff'

import { loadConfig, loadLock } from '../core/config'
import { readTextIfExists, resolvePathWithinRoot } from '../core/io'
import { findProjectRoot } from '../core/project'
import { loadRegistryDataset } from '../registry/source'
import { renderRegistryEntryFiles } from '../registry/render'
import { resolveTargetEntries, type TargetEntry } from '../registry/targets'

export interface DiffOptions {
  components?: string[]
  cwd?: string
}

export interface DiffResult {
  changed: string[]
  patches: string[]
}

export async function runDiff(options: DiffOptions = {}): Promise<DiffResult> {
  const cwd = options.cwd ?? process.cwd()
  const projectRoot = await findProjectRoot(cwd)
  const config = await loadConfig(projectRoot)
  const lock = await loadLock(projectRoot)
  const registry = await loadRegistryDataset({
    cwd: projectRoot,
    registry: config.registry, config,
    requireFiles: true,
    names: options.components?.length ? options.components : [
      ...Object.keys(lock.components), ...Object.keys(lock.blocks), ...Object.keys(lock.themes),
    ],
  })

  const targets = resolveTargetEntries(lock, options.components, registry)

  if (targets.length === 0) {
    return { changed: [], patches: [] }
  }

  const patches: string[] = []
  const changed = new Set<string>()

  for (const target of targets) {
    const renderedFiles = renderRegistryEntryFiles(target.entry, config)

    for (const rendered of renderedFiles) {
      const absolutePath = resolvePathWithinRoot(projectRoot, rendered.relativePath)
      const current = (await readTextIfExists(absolutePath)) ?? ''
      if (current === rendered.content) continue

      changed.add(target.entry.name)
      patches.push(
        createPatch(
          rendered.relativePath,
          current,
          rendered.content,
          'local',
          patchLabelFor(target),
        ),
      )
    }
  }

  return {
    changed: Array.from(changed).sort((left, right) => left.localeCompare(right)),
    patches,
  }
}

function patchLabelFor(target: TargetEntry): string {
  if (target.kind === 'component') {
    return `registry/${target.entry.name}@${target.entry.version}`
  }
  return `registry/${target.kind}/${target.entry.name}@${target.entry.version}`
}
