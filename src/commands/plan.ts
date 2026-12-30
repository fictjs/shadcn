import path from 'node:path'

import { environmentFile, isEnvironmentFile, planEnvironment, type EnvironmentSource } from '../core/environment'
import { developmentOnly } from '../core/dependency'
import { loadConfig, loadLock, mergeProjectConfig } from '../core/config'
import { getThemesDir } from '../core/layout'
import { hashContent, readJsonFile, readTextIfExists, resolvePathWithinRoot } from '../core/io'
import { findProjectRoot } from '../core/project'
import type { FictcnConfig } from '../core/types'
import { ensureTrailingNewline } from '../core/text'
import { checkOutputLanguage, registryDestinations } from '../registry/destinations'
import { getInstallDependencies, renderRegistryEntryFiles, type RenderedRegistryFile } from '../registry/render'
import { loadRegistryCatalog, loadRegistryDataset } from '../registry/source'
import { resolveTargetEntries, type TargetEntry } from '../registry/targets'
import type { AddOptions } from './add'

export type InstallMode = 'all' | 'blocks' | 'themes'
export interface PlannedFile extends RenderedRegistryFile {
  current: string | null
}

function registerTheme(css: string, from: string, to: string) {
  const relative = path.posix.relative(path.posix.dirname(from), to)
  const line = `@import "${relative.startsWith('.') ? relative : './' + relative}";`
  if (css.includes(line)) return css
  const eol = css.includes('\r\n') ? '\r\n' : '\n'
  const lines = css.split(eol)
  const index = lines.findIndex(value => value.trim() === '@tailwind utilities;')
  const position = index >= 0 ? index + 1 : /^\uFEFF?@charset\s/.test(css) ? 1 : 0
  lines.splice(position, 0, line)
  return ensureTrailingNewline(lines.join(eol))
}

// Resolve the complete dependency graph, target paths and conflicts before
// touching a project, including the global imports required by themes.
export async function planInstallation(options: AddOptions, mode: InstallMode | 'update' = 'all', projectConfig?: FictcnConfig) {
  const projectRoot = await findProjectRoot(options.cwd ?? process.cwd())
  const current = projectConfig ?? await loadConfig(projectRoot)
  const config = options.config ? mergeProjectConfig(current, options.config) : current
  const source = { cwd: projectRoot, registry: config.registry, config, useCache: options.useCache }
  let names = [...options.components]
  if (options.all) {
    const catalog = await loadRegistryCatalog(source)
    names.push(...catalog.filter(item => item.kind === 'component').map(item => item.name))
  }
  if (mode !== 'update' && !names.length) throw new Error('Please provide at least one component name.')
  const lock = await loadLock(projectRoot)
  const requested = names.length ? names : [
    ...Object.keys(lock.components), ...Object.keys(lock.blocks), ...Object.keys(lock.themes),
  ]
  const registry = await loadRegistryDataset({ ...source, requireFiles: true, namedOnly: !names.length, names: requested })
  if (names.length && registry.requestedNames) names = registry.requestedNames
  if (mode === 'blocks') {
    for (const name of names) {
      if (!Object.hasOwn(registry.blocks, name)) throw new Error(`Unknown registry block: ${name}`)
    }
  }
  if (mode === 'themes') {
    for (const name of names) {
      if (!registry.themes[name]) {
        const available = Object.keys(registry.themes).sort((a, b) => a.localeCompare(b))
        throw new Error(`Unknown theme: ${name}. Available themes: ${available.join(', ')}`)
      }
    }
  }
  const targets = resolveTargetEntries(lock, names, registry,
    mode === 'themes' ? 'theme' : mode === 'blocks' ? 'block' : undefined)

  checkOutputLanguage(config, lock, targets)
  const destinations = await registryDestinations(config, lock, { root: projectRoot, path: options.path, targets, names })
  const seen = new Map<string, PlannedFile>()
  const groups: (TargetEntry & { files: PlannedFile[]; conflicts: string[]; targets?: Record<string, string> })[] = []
  const dependencies = new Set<string>()
  const tools = new Set<string>()
  const defaults: EnvironmentSource[] = []
  const imports = new Map<string, string>()
  for (const target of targets) {
    const files: PlannedFile[] = []
    const environmentFiles: EnvironmentSource[] = []
    const conflicts: string[] = []
    for (const file of renderRegistryEntryFiles(target.entry, config, destinations)) {
      const location = resolvePathWithinRoot(projectRoot, file.relativePath)
      if (isEnvironmentFile(location)) {
        environmentFiles.push(environmentFile(target.entry.name, path.relative(projectRoot, location), file.content))
        continue
      }
      const previous = seen.get(location)
      if (previous && previous.hash !== file.hash) throw new Error(`Conflicting registry targets: ${file.relativePath}`)
      const planned = previous ?? { ...file, current: await readTextIfExists(location) }
      seen.set(location, planned)
      if (!options.overwrite && planned.current !== null && planned.current !== file.content) {
        const locked = lock[`${target.kind}s`][target.entry.name]?.files[file.relativePath]
        if (mode !== 'update' || !locked || hashContent(planned.current) !== locked) conflicts.push(file.relativePath)
      }
      files.push(planned)
    }
    const moved = files.flatMap(file => file.originalPath ? [[file.originalPath, file.relativePath]] : [])
    groups.push({ ...target, files, conflicts, targets: moved.length ? Object.fromEntries(moved) : undefined })
    if (conflicts.length) continue
    defaults.push(...environmentFiles)
    if (target.entry.metadata?.envVars) defaults.push({ owner: target.entry.name, defaults: target.entry.metadata.envVars })
    for (const dependency of target.entry.devDependencies ?? []) tools.add(dependency)
    for (const dependency of getInstallDependencies(target.entry, config)) dependencies.add(dependency)
    for (const { originalPath, relativePath } of files) {
      if (relativePath.endsWith('.css') && (target.kind === 'theme' || (originalPath ?? relativePath).startsWith(getThemesDir(config) + '/registry/'))) {
        imports.set(relativePath, target.entry.name)
      }
    }
  }
  const readStylesheet = async () => {
    if (!imports.size) return
    const css = resolvePathWithinRoot(projectRoot, config.css)
    if (isEnvironmentFile(css)) throw new Error('An environment file cannot be used as the project stylesheet.')
    if (seen.has(css)) throw new Error(`Theme would overwrite its own stylesheet: ${config.css}`)
    const current = await readTextIfExists(css)
    let content = current ?? ''
    const changed = new Set<string>()
    for (const [file, owner] of imports) {
      const next = registerTheme(content, config.css, file)
      if (content !== next) changed.add(owner)
      content = next
    }
    return { relativePath: config.css, current, content, changed }
  }
  const environment = await planEnvironment(projectRoot, defaults)
  const stylesheet = await readStylesheet()
  const existing = tools.size
    ? await readJsonFile<{ dependencies?: Record<string, string> }>(resolvePathWithinRoot(projectRoot, 'package.json'))
    : {}
  const devDependencies = developmentOnly([...dependencies, ...Object.keys(existing.dependencies ?? {})], tools)
  return { projectRoot, config, lock, registry, groups, environment, files: [...seen.values()], stylesheet, readStylesheet, dependencies, devDependencies }
}
