import colors from 'picocolors'

import { loadConfig, loadLock, saveLock } from '../core/config'
import { hashContent, readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { recordInstallation } from '../core/lock'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'
import type { FictcnLock, LockEntry } from '../core/types'
import { loadRegistryDataset, type RegistryCatalogKind } from '../registry/source'
import { getInstallDependencies, renderRegistryEntryFiles } from '../registry/render'
import { resolveTargetEntries } from '../registry/targets'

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
  const dryRun = Boolean(options.dryRun)

  const targets = resolveTargetEntries(lock, options.components, registry)

  if (targets.length === 0) {
    console.log(colors.yellow('No registry entries to update.'))
    return { updated: [], skipped: [] }
  }

  let lockChanged = false
  const dependencies = new Set<string>()
  const updated = new Set<string>()
  const skipped = new Set<string>()

  for (const target of targets) {
    const renderedFiles = renderRegistryEntryFiles(target.entry, config)
    const lockMap = lockMapFor(lock, target.kind)
    const lockEntry = lockMap[target.entry.name]
    const fileHashes: Record<string, string> = {}
    let conflict: ConflictDetail | null = null

    for (const rendered of renderedFiles) {
      const absolutePath = resolvePathWithinRoot(projectRoot, rendered.relativePath)
      const current = await readTextIfExists(absolutePath)
      const lockedHash = lockEntry?.files[rendered.relativePath]

      if (current !== null && current !== rendered.content && !options.force) {
        const currentHash = hashContent(current)
        if (!lockedHash) {
          conflict = {
            relativePath: rendered.relativePath,
            reason: 'missing-lock-hash',
          }
          break
        }
        if (currentHash !== lockedHash) {
          conflict = {
            relativePath: rendered.relativePath,
            reason: 'hash-mismatch',
          }
          break
        }
      }
    }

    if (conflict) {
      skipped.add(target.entry.name)
      console.log(colors.yellow(createConflictMessage(target.entry.name, conflict)))
      continue
    }

    getInstallDependencies(target.entry, config).forEach(dependency => dependencies.add(dependency))

    for (const rendered of renderedFiles) {
      if (!dryRun) {
        await upsertTextFile(projectRoot, rendered.relativePath, rendered.content)
      }
      fileHashes[rendered.relativePath] = rendered.hash
    }

    if (!dryRun && recordInstallation(lockMap, target.entry, target.entry.source ?? registry.source, fileHashes)) {
      lockChanged = true
    }
    updated.add(target.entry.name)
  }

  if (lockChanged) {
    await saveLock(projectRoot, lock)
  }

  if (!options.skipInstall && !dryRun && dependencies.size > 0) {
    const packageManager = await detectPackageManager(projectRoot)
    await runPackageManagerInstall(
      packageManager,
      projectRoot,
      Array.from(dependencies).sort((left, right) => left.localeCompare(right)),
      false,
    )
  }

  if (updated.size > 0) {
    console.log(colors.green(`${dryRun ? 'Would update' : 'Updated'}: ${Array.from(updated).join(', ')}`))
  }

  return {
    updated: Array.from(updated).sort((left, right) => left.localeCompare(right)),
    skipped: Array.from(skipped).sort((left, right) => left.localeCompare(right)),
  }
}

function lockMapFor(lock: FictcnLock, kind: RegistryCatalogKind): Record<string, LockEntry> {
  if (kind === 'component') return lock.components
  if (kind === 'block') return lock.blocks
  return lock.themes
}

function createConflictMessage(entryName: string, conflict: ConflictDetail): string {
  const reason =
    conflict.reason === 'missing-lock-hash'
      ? 'lock metadata is missing for this file'
      : 'local file hash differs from the lock snapshot'

  return `Skipped ${entryName}; local changes detected in ${conflict.relativePath} (${reason}). Run \`fictcn diff ${entryName}\` to inspect or use --force to override.`
}
