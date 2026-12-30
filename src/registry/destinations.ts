import path from 'node:path'

import { resolvePathWithinRoot } from '../core/io'
import type { FictcnConfig, FictcnLock } from '../core/types'
import { createTemplateContext, resolveTemplatePath } from './context'
import type { TargetEntry } from './targets'

const moduleName = (file: string) => file.replace(/\.[cm]?[jt]sx?$/, '')

interface Override {
  root: string
  path?: string
  targets: TargetEntry[]
  names: string[]
}

// Map canonical registry paths to project destinations. A later installation
// can import a file that was relocated by an earlier, independent add.
export function registryDestinations(config: FictcnConfig, lock: FictcnLock, override?: Override) {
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
  if (override?.path !== undefined) {
    const { root, targets, names } = override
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
        const to = single ? destination : path.posix.join(destination, path.posix.basename(from))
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

  if (!files.size) return
  const context = createTemplateContext(config)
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
      if (!/\.[cm]?[jt]sx?$/.test(from)) return source
      return source.replace(
        /\b(from\s*|import\s*(?:\(\s*)?)(['"])([^'"\r\n]+)\2/g,
        (match, prefix: string, quote: string, specifier: string) => {
          const local = specifier.startsWith('./') || specifier.startsWith('../')
          const original = local ? path.posix.join(path.posix.dirname(from), specifier) : specifier
          const target = aliases.get(moduleName(original)) ?? (local && from !== to ? original : null)
          if (!target) return match
          const relative = path.posix.relative(path.posix.dirname(to), moduleName(target))
          const spec = relative.startsWith('.') ? relative : './' + relative
          return prefix + quote + spec.replaceAll(quote, '\\' + quote) + quote
        },
      )
    },
  }
}

export type RegistryDestinations = ReturnType<typeof registryDestinations>
