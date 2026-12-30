import { isRegistryItemName } from './namespace'
import { readFile, realpath } from 'node:fs/promises'
import path from 'node:path'

import { renderRegistryFont } from './font'
import { renderRegistryCss } from './css'
import { assertPackageSpec } from './dependency'
import { resolvePathWithinRoot } from './paths'
import { registryItemSchema, type Registry, type RegistryItem } from './schema'
import { registryFileTarget } from './target'

export interface RegistrySourceOptions {
  cwd?: string
  registryFile?: string
}

export interface RegistryDiagnostic {
  registryFile: string
  itemName?: string
  filePath?: string
  message: string
}

export interface RegistryValidationReport {
  valid: boolean
  registryFiles: number
  registryFilePaths: string[]
  items: number
  diagnostics: RegistryDiagnostic[]
}

const message = (error: unknown) => error instanceof Error ? error.message : String(error)
const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

function sourceFile(root: string, directory: string, relative: string) {
  const file = relative.replaceAll('\\', '/')
  if (!file || /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(file) || file.split('/').includes('..')) {
    throw new Error('Expected a local relative path without parent traversal.')
  }
  const absolute = resolvePathWithinRoot(root, path.resolve(directory, file))
  if (absolute === directory) throw new Error('Expected a file, received a directory.')
  return absolute
}

/** Read every branch independently so a broken include cannot hide unrelated errors. */
export async function inspectRegistry(options: RegistrySourceOptions = {}) {
  const root = path.resolve(options.cwd ?? process.cwd())
  const entry = path.resolve(root, options.registryFile ?? 'registry.json')
  const diagnostics: RegistryDiagnostic[] = []
  const registryFilePaths: string[] = []
  const sources = new Set<string>()
  const visiting = new Set<string>()
  const visited = new Set<string>()
  const owners = new Map<string, string>()
  const items: RegistryItem[] = []
  let name = ''
  let homepage = ''
  let usesInclude = false
  let count = 0

  async function read(file: string, depth: number): Promise<void> {
    const problem = (text: string, itemName?: string, filePath?: string) => {
      diagnostics.push({ registryFile: file, message: text, itemName, filePath })
    }
    if (depth > 32) return problem('Registry includes exceed the maximum depth of 32.')
    if (path.basename(file) !== 'registry.json') return problem('Expected a file named registry.json.')
    registryFilePaths.push(file)
    let canonical: string
    let json: unknown
    try {
      canonical = await realpath(resolvePathWithinRoot(root, file))
      if (visiting.has(canonical)) return problem('Circular registry include.')
      if (visited.has(canonical)) return problem('Registry included more than once.')
      visited.add(canonical)
      sources.add(canonical)
      json = JSON.parse(await readFile(file, 'utf8'))
    } catch (error) {
      return problem(message(error))
    }
    if (!object(json)) return problem('Expected a registry object.')
    if (!depth) {
      if (typeof json.name !== 'string' || !json.name.trim()) problem('Missing registry name.')
      else name = json.name
      if (typeof json.homepage !== 'string' || !json.homepage.trim()) problem('Missing registry homepage.')
      else homepage = json.homepage
      usesInclude = json.include !== undefined
    }
    if (json.items === undefined && json.include === undefined) problem('A registry requires items or include.')
    if (json.items !== undefined && !Array.isArray(json.items)) problem('Expected an array of items.')
    if (json.include !== undefined && !Array.isArray(json.include)) problem('Expected an array of includes.')
    visiting.add(canonical)
    const directory = usesInclude ? path.dirname(file) : root
    for (const value of Array.isArray(json.items) ? json.items : []) {
      count++
      const parsed = registryItemSchema.safeParse(value)
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          problem(issue.path.join('.') + ' ' + issue.message, typeof value?.name === 'string' ? value.name : undefined)
        }
        continue
      }
      const item = parsed.data
      if (!isRegistryItemName(item.name) || item.name.toLowerCase() === 'registry') {
        problem('Invalid or reserved registry item name.', item.name)
        continue
      }
      if (owners.has(item.name)) problem('Duplicate registry item name.', item.name)
      owners.set(item.name, file)
      for (const spec of [...item.dependencies ?? [], ...item.devDependencies ?? []]) {
        try {
          assertPackageSpec(spec)
        } catch (error) {
          problem(message(error), item.name)
        }
      }
      if (item.type === 'registry:font') {
        try {
          renderRegistryFont(item.name, item.font)
        } catch (error) {
          problem(message(error), item.name)
        }
      }
      if (item.css || item.cssVars) {
        try {
          renderRegistryCss(item)
        } catch (error) {
          problem(message(error), item.name)
        }
      }
      for (const input of item.files ?? []) {
        try {
          if (input.target !== undefined) registryFileTarget(input.target)
          const location = sourceFile(root, directory, input.path)
          if (input.content === undefined) {
            sources.add(await realpath(location))
            input.content = await readFile(location, 'utf8')
          }
          input.path = path.relative(usesInclude ? path.dirname(entry) : root, location).split(path.sep).join('/')
        } catch (error) {
          problem(message(error), item.name, input.path)
        }
      }
      items.push(item)
    }
    for (const include of Array.isArray(json.include) ? json.include : []) {
      if (typeof include !== 'string') {
        problem('Expected a local registry.json include path.')
        continue
      }
      try {
        await read(sourceFile(root, directory, include), depth + 1)
      } catch (error) {
        problem(message(error), undefined, include)
      }
    }
    visiting.delete(canonical)
  }

  await read(entry, 0)
  const byName = new Map(items.map(item => [item.name, item]))
  const done = new Set<string>()
  function visit(item: RegistryItem, stack: string[]) {
    if (done.has(item.name)) return
    if (stack.includes(item.name)) {
      diagnostics.push({
        registryFile: owners.get(item.name)!, itemName: item.name,
        message: 'Circular registry dependency ' + [...stack, item.name].join(' → '),
      })
      return
    }
    for (const dependency of item.registryDependencies ?? []) {
      const local = byName.get(dependency)
      if (local) visit(local, [...stack, item.name])
    }
    done.add(item.name)
  }
  for (const item of items) visit(item, [])
  const registry: Registry = { name, homepage, items }
  const report: RegistryValidationReport = {
    valid: !diagnostics.length, registryFiles: registryFilePaths.length, registryFilePaths, items: count, diagnostics,
  }
  return { root, registry, report, sources }
}

export async function validateRegistry(options: RegistrySourceOptions = {}): Promise<RegistryValidationReport> {
  return (await inspectRegistry(options)).report
}

export function formatRegistryDiagnostics(report: RegistryValidationReport): string {
  return report.diagnostics.map(issue =>
    [issue.registryFile, issue.itemName, issue.filePath, issue.message].filter(Boolean).join(' · '),
  ).join('\n')
}
