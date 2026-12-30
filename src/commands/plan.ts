import path from 'node:path'

import { loadConfig, loadLock } from '../core/config'
import { readTextIfExists, resolvePathWithinRoot } from '../core/io'
import { findProjectRoot } from '../core/project'
import { ensureTrailingNewline } from '../core/text'
import { renderRegistryEntryFiles, type RenderedRegistryFile } from '../registry/render'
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
export async function planInstallation(options: AddOptions, mode: InstallMode = 'all') {
  const projectRoot = await findProjectRoot(options.cwd ?? process.cwd())
  const config = await loadConfig(projectRoot)
  const source = { cwd: projectRoot, registry: config.registry }
  const names = [...options.components]
  if (options.all) {
    const catalog = await loadRegistryCatalog(source)
    names.push(...catalog.filter(item => item.kind === 'component').map(item => item.name))
  }
  if (!names.length) throw new Error('Please provide at least one component name.')
  const registry = await loadRegistryDataset({ ...source, requireFiles: true, names })
  const lock = await loadLock(projectRoot)
  if (mode === 'blocks') {
    for (const name of names) {
      if (!Object.hasOwn(registry.blocks, name)) throw new Error(`Unknown registry block: ${name}`)
    }
  }
  const targets: TargetEntry[] = mode === 'themes'
    ? [...new Set(names)].map(name => {
      const entry = registry.themes[name]
      if (!entry) {
        const available = Object.keys(registry.themes).sort((a, b) => a.localeCompare(b))
        throw new Error(`Unknown theme: ${name}. Available themes: ${available.join(', ')}`)
      }
      return { kind: 'theme', entry }
    })
    : resolveTargetEntries(lock, names, registry)

  const seen = new Map<string, PlannedFile>()
  const groups: (TargetEntry & { files: PlannedFile[]; conflicts: string[] })[] = []
  let stylesheet: { relativePath: string; current: string | null; content: string } | undefined
  for (const target of targets) {
    const files: PlannedFile[] = []
    const conflicts: string[] = []
    for (const file of renderRegistryEntryFiles(target.entry, config)) {
      const location = resolvePathWithinRoot(projectRoot, file.relativePath)
      const previous = seen.get(location)
      if (previous && previous.hash !== file.hash) throw new Error(`Conflicting registry targets: ${file.relativePath}`)
      const planned = previous ?? { ...file, current: await readTextIfExists(location) }
      seen.set(location, planned)
      if (!options.overwrite && planned.current !== null && planned.current !== file.content) {
        conflicts.push(file.relativePath)
      }
      files.push(planned)
    }
    groups.push({ ...target, files, conflicts })
    if (target.kind !== 'theme' || conflicts.length) continue
    const css = resolvePathWithinRoot(projectRoot, config.css)
    if (seen.has(css)) throw new Error(`Theme would overwrite its own stylesheet: ${config.css}`)
    if (!stylesheet) {
      const current = await readTextIfExists(css)
      stylesheet = { relativePath: config.css, current, content: current ?? '' }
    }
    for (const file of files) {
      stylesheet.content = registerTheme(stylesheet.content, config.css, file.relativePath)
    }
  }
  return { projectRoot, config, lock, registry, groups, files: [...seen.values()], stylesheet }
}
