import path from 'node:path'

import { projectSourcePath } from '../core/language'
import { resolvePathWithinRoot } from '../core/io'
import type { FictcnConfig, FictcnLock } from '../core/types'
import { createTemplateContext, resolveTemplatePath } from './context'
import { packageImports } from './package-imports'
import { rewriteModuleSpecifiers } from '../../packages/registry/src/module-specifiers'
import type { TargetEntry } from './targets'

const moduleName = (file: string) => file.replace(/\.[cm]?[jt]sx?$/, '')

interface Override {
  root: string
  path?: string
  targets?: TargetEntry[]
  names?: string[]
}

// Replacing an entry in the lock must not detach its old JSX/TSX files.
// Compare the canonical paths first so --path mappings survive reinstallation.
export function checkOutputLanguage(config: FictcnConfig, lock: FictcnLock, targets: TargetEntry[]) {
  const alternate = { ...config, tsx: config.tsx === false }
  for (const { entry, kind } of targets) {
    const entries = lock[`${kind}s`]
    if (!Object.hasOwn(entries, entry.name)) continue
    const installed = entries[entry.name]!
    const tracked = (path: string) => Object.hasOwn(installed.files, installed.targets?.[path] ?? path)
    for (const file of entry.files) {
      const current = resolveTemplatePath(file.path, config)
      if (tracked(current)) continue
      const previous = resolveTemplatePath(file.path, alternate)
      if (previous === current || !tracked(previous)) continue
      const location = installed.targets?.[previous] ?? previous
      throw new Error(`Restore tsx: ${alternate.tsx} in fictcn.json before updating ${location}. Existing files cannot be converted in place.`)
    }
  }
}

// Map canonical registry paths to project destinations. A later installation
// can import a file that was relocated by an earlier, independent add.
export async function registryDestinations(config: FictcnConfig, lock: FictcnLock, override: Override) {
  const files = new Map<string, string>()
  const occupied = new Map<string, string>()
  const installed = new Set<string>()
  for (const group of [lock.components, lock.blocks, lock.themes]) {
    for (const entry of Object.values(group)) {
      for (const file of Object.keys(entry.files)) installed.add(file)
      for (const [from, to] of Object.entries(entry.targets ?? {})) {
        files.set(from, to)
        occupied.set(to, from)
      }
    }
  }
  if (override.path !== undefined) {
    const { root, targets = [], names = [] } = override
    if (!override.path.trim()) throw new Error('Expected a file or directory for --path.')
    const absolute = resolvePathWithinRoot(root, override.path.replaceAll('\\', '/'))
    const destination = path.relative(root, absolute).split(path.sep).join('/')
    const single = path.posix.basename(destination).slice(0, -1).includes('.') && !/[\\/]$/.test(override.path)
    if (single && new Set(names).size !== 1) throw new Error('A file --path requires a single registry item.')
    let used = false
    for (const { entry } of targets) {
      for (const [index, file] of entry.files.entries()) {
        if (single && (entry.name !== names[0] || index > 0)) continue
        const from = resolveTemplatePath(file.path, config)
        const to = single ? projectSourcePath(destination, config) : path.posix.join(destination, path.posix.basename(from))
        used = true
        const current = files.get(from) ?? from
        if (installed.has(current) && current !== to) {
          // Dependencies that are already installed keep their existing location.
          if (!names.includes(entry.name)) continue
          throw new Error('Already installed at ' + current + '. Remove the item before changing its path.')
        }
        if ((occupied.has(to) && occupied.get(to) !== from) || (installed.has(to) && current !== to)) {
          throw new Error('Conflicting registry targets: ' + to)
        }
        occupied.set(to, from)
        if (to !== from) files.set(from, to)
      }
    }
    if (single && !used) throw new Error('No primary file for --path.')
  }

  const resolveImport = await packageImports(override.root, config.tsx)
  if (!files.size && !resolveImport) return
  const context = createTemplateContext(config)
  const specifiers = new Map<string, string>()
  if (resolveImport) {
    const candidates = new Set([...installed, ...files.keys(), projectSourcePath(config.libDir + '/cn.ts', config), projectSourcePath(config.libDir + '/variants.ts', config)])
    for (const { entry } of override.targets ?? []) {
      for (const file of entry.files) candidates.add(resolveTemplatePath(file.path, config))
    }
    for (const file of candidates) {
      if (!/\.[cm]?[jt]sx?$/.test(file) || file.endsWith('.d.ts')) continue
      const id = resolveImport(files.get(file) ?? file)
      if (!id) continue
      for (const specifier of [file, context.aliasFor(file)]) {
        const name = moduleName(specifier)
        specifiers.set(name, id)
        if (name.endsWith('/index')) specifiers.set(name.slice(0, -6), id)
      }
    }
    if (!files.size && !specifiers.size) return
  }
  const aliases = new Map<string, string>()
  for (const [from, to] of files) {
    aliases.set(moduleName(context.aliasFor(from)), to)
    aliases.set(moduleName(from), to)
  }

  return {
    files,
    rewrite(from: string, source: string) {
      const to = files.get(from) ?? from
      if (occupied.has(to) && occupied.get(to) !== from) throw new Error('Conflicting registry targets: ' + to)
      return rewriteModuleSpecifiers(source, from, specifier => {
        const local = specifier.startsWith('./') || specifier.startsWith('../')
        const original = local ? path.posix.join(path.posix.dirname(from), specifier) : specifier
        const reference = specifiers.get(moduleName(original))
        if (reference) return reference
        const target = aliases.get(moduleName(original)) ?? (local && from !== to ? original : null)
        if (!target) return
        const relative = path.posix.relative(path.posix.dirname(to), moduleName(target))
        return relative.startsWith('.') ? relative : './' + relative
      })
    },
  }
}

export type RegistryDestinations = Awaited<ReturnType<typeof registryDestinations>>
