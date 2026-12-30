import colors from 'picocolors'

import { saveLock, saveRegistryItems } from '../core/config'
import { applyEnvironment } from '../core/environment'
import { upsertTextFile } from '../core/io'
import { recordInstallation } from '../core/lock'
import { detectPackageManager, runPackageManagerInstall } from '../core/project'
import { planInstallation } from './plan'

export interface UpdateOptions {
  components?: string[]
  cwd?: string
  force?: boolean
  skipInstall?: boolean
  dryRun?: boolean
}

export interface UpdateResult {
  updated: string[]
  skipped: string[]
}

type ConflictReason = 'missing-lock-hash' | 'hash-mismatch'

interface ConflictDetail {
  relativePath: string
  reason: ConflictReason
}

export async function runUpdate(options: UpdateOptions = {}): Promise<UpdateResult> {
  const { projectRoot, config, registry, lock, groups, dependencies, devDependencies, stylesheet, environment } = await planInstallation({
    ...options, components: options.components ?? [], overwrite: options.force,
  }, 'update')
  const dryRun = Boolean(options.dryRun)

  if (groups.length === 0) {
    console.log(colors.yellow('No registry entries to update.'))
    return { updated: [], skipped: [] }
  }

  let lockChanged = false
  const updated = new Set<string>()
  const skipped = new Set<string>()

  for (const target of groups) {
    const lockMap = lock[`${target.kind}s`]
    const lockEntry = lockMap[target.entry.name]
    const fileHashes = Object.fromEntries(target.files.map(file => [file.relativePath, file.hash]))
    const relativePath = target.conflicts[0]
    if (relativePath) {
      skipped.add(target.entry.name)
      console.log(colors.yellow(createConflictMessage(target.entry.name, {
        relativePath,
        reason: lockEntry?.files[relativePath] ? 'hash-mismatch' : 'missing-lock-hash',
      })))
      continue
    }

    for (const rendered of target.files) {
      if (!dryRun) {
        await upsertTextFile(projectRoot, rendered.relativePath, rendered.content)
      }
    }

    if (!dryRun && recordInstallation(lockMap, target.entry, target.entry.source ?? registry.source, fileHashes, target.targets)) {
      lockChanged = true
    }
    updated.add(target.entry.name)
  }

  await applyEnvironment(environment, dryRun, console.log)
  if (!dryRun && stylesheet?.changed.size) {
    await upsertTextFile(projectRoot, stylesheet.relativePath, stylesheet.content)
  }
  if (lockChanged) {
    if (registry.addresses) {
      await saveRegistryItems(projectRoot, config, new Map([...registry.addresses].filter(([name]) => !skipped.has(name))))
    }
    await saveLock(projectRoot, lock)
  }

  if (!options.skipInstall && !dryRun && (dependencies.size || devDependencies.length)) {
    const packageManager = await detectPackageManager(projectRoot)
    await runPackageManagerInstall(
      packageManager,
      projectRoot,
      Array.from(dependencies).sort((left, right) => left.localeCompare(right)),
      false,
    )
    await runPackageManagerInstall(packageManager, projectRoot, devDependencies, true)
  }

  if (updated.size > 0) {
    console.log(colors.green(`${dryRun ? 'Would update' : 'Updated'}: ${Array.from(updated).join(', ')}`))
  }

  return {
    updated: Array.from(updated).sort((left, right) => left.localeCompare(right)),
    skipped: Array.from(skipped).sort((left, right) => left.localeCompare(right)),
  }
}

function createConflictMessage(entryName: string, conflict: ConflictDetail): string {
  const reason =
    conflict.reason === 'missing-lock-hash'
      ? 'lock metadata is missing for this file'
      : 'local file hash differs from the lock snapshot'

  return `Skipped ${entryName}; local changes detected in ${conflict.relativePath} (${reason}). Run \`fictcn diff ${entryName}\` to inspect or use --force to override.`
}
