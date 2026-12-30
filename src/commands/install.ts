import colors from 'picocolors'

import { ensureConfigFile, saveLock, saveRegistryItems } from '../core/config'
import { applyEnvironment } from '../core/environment'
import { upsertTextFile } from '../core/io'
import { recordInstallation } from '../core/lock'
import { detectPackageManager, runPackageManagerInstall } from '../core/project'
import type { AddResult } from '../core/types'
import type { AddOptions } from './add'
import { planInstallation, type InstallMode } from './plan'

export async function installEntries(options: AddOptions, mode: InstallMode = 'all'): Promise<AddResult> {
  return installPlan(await planInstallation(options, mode), options, mode)
}

export async function installPlan(
  plan: Awaited<ReturnType<typeof planInstallation>>,
  options: AddOptions,
  mode: InstallMode = 'all',
): Promise<AddResult> {
  const { projectRoot, config, lock, registry, groups, stylesheet, environment } = plan
  const log = (message: string) => { if (!options.silent) console.log(message) }
  const dryRun = Boolean(options.dryRun)
  if (!dryRun) await ensureConfigFile(projectRoot, config)
  let lockChanged = false

  const added: string[] = []
  const updated: string[] = []
  const skipped: string[] = []

  for (const { kind, entry, files, conflicts, targets } of groups) {
    const installed = kind === 'block' ? lock.blocks : kind === 'theme' ? lock.themes : lock.components
    const report = mode !== 'blocks' || kind === 'block'
    if (conflicts.length > 0) {
      if (report) skipped.push(entry.name)
      log(colors.yellow(`Skipped ${entry.name}; conflicting files:`))
      for (const conflictPath of conflicts) {
        log(colors.yellow(`  - ${conflictPath}`))
      }
      continue
    }

    const fileHashes = Object.fromEntries(files.map(file => [file.relativePath, file.hash]))
    for (const file of files) {
      if (!dryRun) {
        await upsertTextFile(projectRoot, file.relativePath, file.content)
      }
    }

    if (report) {
      const results = Object.hasOwn(installed, entry.name) ? updated : added
      results.push(entry.name)
    }

    if (!dryRun && recordInstallation(installed, entry, entry.source ?? registry.source, fileHashes, targets)) {
      lockChanged = true
    }
  }

  await applyEnvironment(environment, dryRun, log)
  if (!dryRun && stylesheet && stylesheet.content !== stylesheet.current) {
    await upsertTextFile(projectRoot, stylesheet.relativePath, stylesheet.content)
  }
  if (!dryRun && lockChanged) {
    if (registry.addresses) {
      await saveRegistryItems(projectRoot, config, new Map([...registry.addresses].filter(([name]) => !skipped.includes(name))))
    }
    await saveLock(projectRoot, lock)
  }

  if (!options.skipInstall && !dryRun) {
    const dependencies = Array.from(plan.dependencies).sort((left, right) => left.localeCompare(right))

    if (dependencies.length || plan.devDependencies.length) {
      const packageManager = await detectPackageManager(projectRoot)
      log(colors.cyan(`Installing component dependencies via ${packageManager}...`))
      await runPackageManagerInstall(packageManager, projectRoot, dependencies, false, options.silent)
      await runPackageManagerInstall(packageManager, projectRoot, plan.devDependencies, true, options.silent)
    }
  }

  if (added.length > 0) {
    log(colors.green(`${dryRun ? 'Would add' : 'Added'}: ${added.join(', ')}`))
  }
  if (updated.length > 0) {
    log(colors.green(`${dryRun ? 'Would update' : 'Updated'}: ${updated.join(', ')}`))
  }
  if (skipped.length > 0) {
    log(colors.yellow(`${dryRun ? 'Would skip' : 'Skipped'}: ${skipped.join(', ')}`))
  }

  return { added, updated, skipped }
}
