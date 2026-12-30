import colors from 'picocolors'

import { ensureConfigFile, loadConfig, loadLock, saveLock } from '../core/config'
import { readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { recordInstallation } from '../core/lock'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'
import type { AddResult } from '../core/types'
import { getInstallDependencies, renderRegistryEntryFiles } from '../registry/render'
import { loadRegistryCatalog, loadRegistryDataset } from '../registry/source'
import { resolveTargetEntries } from '../registry/targets'
import type { AddOptions } from './add'
import { runThemeApply } from './theme'

// Resolve all inputs before writing, so a mixed command installs each shared
// dependency once and records components and blocks in their original lock sections.
export async function installEntries(options: AddOptions, blocksOnly = false): Promise<AddResult> {
  const cwd = options.cwd ?? process.cwd()
  const projectRoot = await findProjectRoot(cwd)
  const config = await loadConfig(projectRoot)
  const dryRun = Boolean(options.dryRun)

  const names = [...options.components]
  if (options.all) {
    const catalog = await loadRegistryCatalog({ cwd: projectRoot, registry: config.registry })
    names.push(...catalog.filter(item => item.kind === 'component').map(item => item.name))
  }
  if (!names.length) throw new Error('Please provide at least one component name.')
  const registry = await loadRegistryDataset({
    cwd: projectRoot,
    registry: config.registry,
    requireFiles: true,
    names,
  })
  const lock = await loadLock(projectRoot)
  if (blocksOnly) {
    for (const name of names) {
      if (!Object.hasOwn(registry.blocks, name)) throw new Error(`Unknown registry block: ${name}`)
    }
  }
  const targets = resolveTargetEntries(lock, names, registry)
  if (!dryRun) await ensureConfigFile(projectRoot, config)
  let lockChanged = false

  const dependencySet = new Set<string>()
  const added: string[] = []
  const updated: string[] = []
  const skipped: string[] = []

  const themes: string[] = []
  for (const { kind, entry } of targets) {
    if (kind === 'theme') {
      themes.push(entry.name)
      continue
    }
    const installed = kind === 'block' ? lock.blocks : lock.components
    const report = !blocksOnly || kind === 'block'
    const plannedFiles = renderRegistryEntryFiles(entry, config)
    const conflictPaths: string[] = []
    if (!options.overwrite) {
      for (const file of plannedFiles) {
        const absolutePath = resolvePathWithinRoot(projectRoot, file.relativePath)
        const existing = await readTextIfExists(absolutePath)
        if (existing !== null && existing !== file.content) {
          conflictPaths.push(file.relativePath)
        }
      }
    }

    if (conflictPaths.length > 0) {
      if (report) skipped.push(entry.name)
      console.log(colors.yellow(`Skipped ${entry.name}; conflicting files:`))
      for (const conflictPath of conflictPaths) {
        console.log(colors.yellow(`  - ${conflictPath}`))
      }
      continue
    }

    getInstallDependencies(entry, config).forEach(dependency => dependencySet.add(dependency))

    const fileHashes: Record<string, string> = {}
    for (const file of plannedFiles) {
      if (!dryRun) {
        await upsertTextFile(projectRoot, file.relativePath, file.content)
      }
      fileHashes[file.relativePath] = file.hash
    }

    if (report) {
      const results = Object.hasOwn(installed, entry.name) ? updated : added
      results.push(entry.name)
    }

    if (!dryRun && recordInstallation(installed, entry, registry.source, fileHashes)) {
      lockChanged = true
    }
  }

  if (!dryRun && lockChanged) {
    await saveLock(projectRoot, lock)
  }

  if (!options.skipInstall && !dryRun) {
    const dependencies = Array.from(dependencySet).sort((left, right) => left.localeCompare(right))

    if (dependencies.length > 0) {
      const packageManager = await detectPackageManager(projectRoot)
      console.log(colors.cyan(`Installing component dependencies via ${packageManager}...`))
      await runPackageManagerInstall(packageManager, projectRoot, dependencies, false)
    }
  }

  if (added.length > 0) {
    console.log(colors.green(`${dryRun ? 'Would add' : 'Added'}: ${added.join(', ')}`))
  }
  if (updated.length > 0) {
    console.log(colors.green(`${dryRun ? 'Would update' : 'Updated'}: ${updated.join(', ')}`))
  }
  if (skipped.length > 0) {
    console.log(colors.yellow(`${dryRun ? 'Would skip' : 'Skipped'}: ${skipped.join(', ')}`))
  }

  if (themes.length) {
    const result = await runThemeApply({ cwd: projectRoot, themes, overwrite: options.overwrite, dryRun })
    added.push(...result.added)
    updated.push(...result.updated)
    skipped.push(...result.skipped)
  }
  return { added, updated, skipped }
}
