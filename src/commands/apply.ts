import { isDeepStrictEqual } from 'node:util'

import {
  configureDesign, designFlags, designFonts, designKeys, parseDesignParts, type DesignOptions,
} from '../../packages/styles/src/design'
import { loadConfig, loadLock, saveLock } from '../core/config'
import { CONFIG_FILE, LOCK_FILE } from '../core/constants'
import { rewriteDesignCss } from '../core/design-css'
import { hashContent, patchJsonc, readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { recordInstallation } from '../core/lock'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'
import type { FictcnConfig } from '../core/types'
import { registryDestinations } from '../registry/destinations'
import { getBuiltinBlock, getBuiltinComponent } from '../registry'
import { getBuiltinExample } from '../registry/examples'
import { inlinePalette } from '../core/inline-colors'
import { renderRegistryEntryFiles } from '../registry/render'
import { loadRegistryDataset } from '../registry/source'

export interface ApplyOptions extends DesignOptions {
  cssVariables?: boolean
  cwd?: string
  only?: string
  dryRun?: boolean
  skipInstall?: boolean
  force?: boolean
  silent?: boolean
}

function nextConfig(previous: FictcnConfig, options: ApplyOptions): FictcnConfig {
  const preset = configureDesign(previous, options)
  const parts = parseDesignParts(options.only)
  if (!parts) return { ...previous, ...preset, ...(options.cssVariables !== undefined && { cssVariables: options.cssVariables }) }
  if (options.cssVariables !== undefined) throw new Error('Apply --css-variables or --no-css-variables without --only.')
  const design = { ...previous.design }
  for (const key of designKeys) {
    const value = preset.design?.[key]
    if (value === undefined || key === 'iconLibrary') continue
    if (parts.includes(key === 'font' || key === 'fontHeading' ? 'font' : 'theme')) {
      Object.assign(design, { [key]: value })
    }
  }
  return Object.keys(design).length ? { ...previous, design } : previous
}

function patchConfig(text: string, previous: FictcnConfig, next: FictcnConfig) {
  const patch = (keys: string[], value: unknown) => {
    text = patchJsonc(text, keys, value)
  }
  if (previous.cssVariables !== next.cssVariables) patch(['cssVariables'], next.cssVariables)
  if (previous.style !== next.style) patch(['style'], next.style)
  if (!previous.design && next.design) patch(['design'], next.design)
  else {
    for (const key of [...designKeys, ...designFlags]) {
      if (previous.design?.[key] !== next.design?.[key]) patch(['design', key], next.design?.[key])
    }
  }
  return text
}

/** Prepare every affected file and check local changes before installing dependencies or writing. */
export async function runApply(options: ApplyOptions) {
  if (options.preset === undefined && options.style === undefined && options.cssVariables === undefined &&
      ![...designKeys, ...designFlags].some(key => options[key] !== undefined)) {
    throw new Error('Specify a preset or at least one design option.')
  }
  const root = await findProjectRoot(options.cwd ?? process.cwd())
  const read = (name: string) => readTextIfExists(resolvePathWithinRoot(root, name))
  const source = await read(CONFIG_FILE)
  if (source === null) throw new Error('Run fictcn init before applying a preset.')
  const previous = await loadConfig(root)
  const next = nextConfig(previous, options)
  const lock = await loadLock(root)
  const writes = new Map<string, string>()
  const conflicts = new Set<string>()
  const packages = new Map<string, string>()
  let save = false
  const configText = patchConfig(source, previous, next)
  if (source !== configText) writes.set(CONFIG_FILE, configText)
  if (!isDeepStrictEqual(previous.design, next.design)) {
    const css = await read(next.css)
    if (css === null) throw new Error(`Missing stylesheet ${next.css}. Run fictcn init first.`)
    const content = rewriteDesignCss(css, previous.design, next.design, { force: options.force })
    if (css !== content) writes.set(next.css, content)
  }

  // Never follow an arbitrary URL from the lockfile. CSS-only changes do
  // not need to contact the registry at all.
  const destinations = await registryDestinations(previous, lock, { root })
  const inline = (config: FictcnConfig) => config.cssVariables === false ? inlinePalette(config.design) : null
  const colorsChanged = !isDeepStrictEqual(inline(previous), inline(next))
  const sourcesChanged = colorsChanged || (previous.design?.iconLibrary ?? 'lucide') !== (next.design?.iconLibrary ?? 'lucide')
  const entries = [
    ...Object.entries(lock.components).map(([name, installed]) => ({ name, installed, kind: 'components' as const })),
    ...sourcesChanged ? Object.entries(lock.blocks).map(([name, installed]) => ({ name, installed, kind: 'blocks' as const })) : [],
  ]
  const templatesChanged = sourcesChanged || previous.style !== next.style || previous.design?.rtl !== next.design?.rtl
  const names = templatesChanged ? entries.flatMap(({ name, installed: { source } }) => {
    if (source === 'builtin' && !name.startsWith('@')) return []
    if (previous.registryItems?.[name] === source) return [name]
    if (source.startsWith('@') && name.startsWith(source + '/') && previous.registries?.[source]) return [name]
    return source === previous.registry && !name.startsWith('@') ? [name] : []
  }) : []
  const remote = names.length
    ? await loadRegistryDataset({ cwd: root, config: previous, names, namedOnly: true, requireFiles: true })
    : null
  const themed = previous.style !== next.style && names.some(name => name.startsWith('@'))
    ? await loadRegistryDataset({ cwd: root, config: next, names: names.filter(name => name.startsWith('@')), requireFiles: true })
    : null

  for (const { name, installed, kind } of entries) {
    const plain = name.replace(/^@(?:fict|shadcn)\//, '')
    const entry = installed.source === 'builtin'
      ? kind === 'blocks' ? getBuiltinBlock(plain) : getBuiltinComponent(plain) ?? (colorsChanged ? getBuiltinExample(plain) : null)
      : names.includes(name) ? remote?.[kind][name] : null
    if (!entry || (entry.example && !sourcesChanged)) continue
    const targetEntry = themed?.[kind][name] && name.startsWith('@') ? themed[kind][name] : entry
    for (const spec of entry.designDependencies?.(next.design ?? {}) ?? []) {
      const name = spec.lastIndexOf('@') > 0 ? spec.slice(0, spec.lastIndexOf('@')) : spec
      packages.set(name, spec)
    }
    const before = renderRegistryEntryFiles(entry, previous, destinations)
    const after = renderRegistryEntryFiles(targetEntry, next, destinations)
    const hashes = { ...installed.files }
    let changed = false
    for (const file of after) {
      const target = file.relativePath
      const old = before.find(item => item.relativePath === target)
      if (old?.hash === file.hash) continue
      if (!Object.hasOwn(hashes, target)) {
        throw new Error(`Untracked target ${target}. Update the installed ${name} component before applying a style.`)
      }
      const current = await read(target)
      if (current !== file.content) {
        if (!options.force && (current === null || hashContent(current) !== hashes[target] || hashes[target] !== old?.hash)) {
          conflicts.add(target)
          continue
        }
        if (writes.has(target)) throw new Error(`Duplicate preset target: ${target}`)
        writes.set(target, file.content)
      }
      hashes[target] = file.hash
      changed = true
    }
    if (changed && recordInstallation(lock[kind], { name, version: targetEntry.version }, installed.source, hashes, installed.targets)) save = true
  }
  if (conflicts.size) {
    throw new Error(`Local changes or outdated templates. Update the components or use --force to replace:\n${[...conflicts].join('\n')}`)
  }

  const manifest = await readJsonFile<{ dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>(
    resolvePathWithinRoot(root, 'package.json'),
  )
  for (const font of designFonts(next.design ?? {})) packages.set(font.dependency, font.dependency)
  const dependencies = [...packages].filter(([name]) => !manifest.dependencies?.[name] && !manifest.devDependencies?.[name])
    .map(([, spec]) => spec)
  const files = [...writes.keys(), ...(save ? [LOCK_FILE] : [])]
  if (!options.dryRun) {
    if (dependencies.length && !options.skipInstall) {
      await runPackageManagerInstall(await detectPackageManager(root), root, dependencies, false, options.silent)
    }
    for (const [file, content] of writes) await upsertTextFile(root, file, content)
    if (save) await saveLock(root, lock)
  }
  if (!options.silent) {
    if (dependencies.length && options.skipInstall) console.log(`Required packages: ${dependencies.join(', ')}`)
    console.log(files.length ? `${options.dryRun ? 'Would update' : 'Updated'}: ${files.join(', ')}` : 'Preset already applied.')
  }
  return { files, dependencies }
}
