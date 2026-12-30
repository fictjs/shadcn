import { createPatch } from 'diff'

import type { TargetEntry } from '../registry/targets'
import { planInstallation } from './plan'

export interface DiffOptions {
  components?: string[]
  cwd?: string
}

export interface DiffResult {
  changed: string[]
  patches: string[]
}

export async function runDiff(options: DiffOptions = {}): Promise<DiffResult> {
  const { groups, stylesheet, environment } = await planInstallation({
    ...options, components: options.components ?? [], overwrite: true,
  }, 'update')
  const patches: string[] = []
  const changed = new Set<string>()

  for (const target of groups) {
    for (const rendered of target.files) {
      const current = rendered.current ?? ''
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

  for (const file of environment) {
    for (const name of file.changed) changed.add(name)
    patches.push(createPatch(file.relativePath, '', file.content, 'local', 'missing variables'))
  }
  if (stylesheet?.changed.size) {
    for (const name of stylesheet.changed) changed.add(name)
    patches.push(createPatch(stylesheet.relativePath, stylesheet.current ?? '', stylesheet.content, 'local', 'registry imports'))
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
