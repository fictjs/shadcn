import {
  RegistryItemNotFoundError, RegistryLocalFileError, RegistryParseError, RegistryValidationError,
} from './errors'
import { registryItemSchemaUrl } from './urls'
import { isRegistryItemName } from './namespace'
import { readFile, realpath } from 'node:fs/promises'
import path from 'node:path'

import { renderRegistryFont } from './font'
import { renderRegistryCss } from './css'
import { assertPackageSpec } from './dependency'
import { resolvePathWithinRoot } from './paths'
import { registryItemSchema, type Registry, type RegistryItem } from './schema'
import { registryEnvVars } from './environment'
import { registryFileTarget } from './target'

export interface RegistrySourceOptions {
  cwd?: string
  registryFile?: string
}

export interface RegistryDiagnostic {
  registryFile: string
  itemName?: string
  filePath?: string
  code?: 'LOCAL_FILE_ERROR' | 'PARSE_ERROR'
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

function sourceFile(root: string, directory: string, relative: string, remote: boolean) {
  const file = relative.replaceAll('\\', '/')
  if (!file || /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(file) || file.split('/').includes('..')) {
    throw new Error('Expected a local relative path without parent traversal.')
  }
  if (remote) {
    if (/\p{Cc}/u.test(file) || path.posix.normalize(file) === '.') throw new Error('Invalid registry source file.')
    return path.posix.join(directory, file)
  }
  const absolute = resolvePathWithinRoot(root, resolvePathWithinRoot(directory, file))
  if (absolute === directory) throw new Error('Expected a file, received a directory.')
  return absolute
}

/** Read every branch independently so a broken include cannot hide unrelated errors. */
async function inspectSources(
  options: RegistrySourceOptions, files: boolean | ReadonlySet<string>, reader?: (file: string) => Promise<string>,
) {
  const paths = reader ? path.posix : path
  const root = reader ? '.' : path.resolve(options.cwd ?? process.cwd())
  const entry = reader ? 'registry.json' : path.resolve(root, options.registryFile ?? 'registry.json')
  const source = (directory: string, file: string) => sourceFile(root, directory, file, Boolean(reader))
  const text = reader ?? ((file: string) => readFile(file, 'utf8'))
  const diagnostics: RegistryDiagnostic[] = []
  const registryFilePaths: string[] = []
  const sources = new Set<string>()
  const visiting = new Set<string>()
  const visited = new Set<string>()
  const owners = new Map<string, string>()
  const items: RegistryItem[] = []
  let name = ''
  let homepage = ''
  let metadata: Record<string, unknown> = {}
  let usesInclude = false
  let count = 0

  async function read(file: string, depth: number): Promise<void> {
    const problem = (text: string, itemName?: string, filePath?: string, code?: RegistryDiagnostic['code']) => {
      diagnostics.push({ registryFile: file, message: text, itemName, filePath, ...(code && { code }) })
    }
    if (depth > 32) return problem('Registry includes exceed the maximum depth of 32.')
    if (paths.basename(file) !== 'registry.json') return problem('Expected a file named registry.json.')
    registryFilePaths.push(file)
    let canonical: string
    let json: unknown
    try {
      canonical = reader ? file : await realpath(resolvePathWithinRoot(root, file))
      if (visiting.has(canonical)) return problem('Circular registry include.')
      if (visited.has(canonical)) return problem('Registry included more than once.')
      visited.add(canonical)
      sources.add(canonical)
      json = JSON.parse(await text(file))
    } catch (error) {
      return problem(message(error), undefined, undefined, error instanceof SyntaxError ? 'PARSE_ERROR' : 'LOCAL_FILE_ERROR')
    }
    if (!object(json)) return problem('Expected a registry object.')
    if (!depth) {
      if (typeof json.name !== 'string' || !json.name.trim()) problem('Missing registry name.')
      else name = json.name
      if (typeof json.homepage !== 'string' || !json.homepage.trim()) problem('Missing registry homepage.')
      else homepage = json.homepage
      usesInclude = json.include !== undefined
      metadata = { ...json }
      delete metadata.include
    }
    if (json.items === undefined && json.include === undefined) problem('A registry requires items or include.')
    if (json.items !== undefined && !Array.isArray(json.items)) problem('Expected an array of items.')
    if (json.include !== undefined && !Array.isArray(json.include)) problem('Expected an array of includes.')
    visiting.add(canonical)
    const directory = usesInclude ? paths.dirname(file) : root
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
      if (value.envVars !== undefined) {
        try {
          registryEnvVars(value.envVars)
        } catch (error) {
          problem(message(error), item.name)
        }
      }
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
          const location = source(directory, input.path)
          if (input.content === undefined && (files === true || (files && files.has(item.name)))) {
            try {
              sources.add(reader ? location : await realpath(location))
              input.content = await text(location)
            } catch (error) {
              problem(message(error), item.name, location, 'LOCAL_FILE_ERROR')
              continue
            }
          }
          input.path = paths.relative(usesInclude ? paths.dirname(entry) : root, location).split(paths.sep).join('/')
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
        await read(source(directory, include), depth + 1)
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
  const registry: Registry = { ...metadata, name, homepage, items }
  const report: RegistryValidationReport = {
    valid: !diagnostics.length, registryFiles: registryFilePaths.length, registryFilePaths, items: count, diagnostics,
  }
  return { root, registry, report, sources }
}

// Remote sources use only POSIX paths and the supplied reader. No include or
// item path from an external registry is passed to a local filesystem API.
export async function inspectRegistrySource(reader: (file: string) => Promise<string>, files: boolean | ReadonlySet<string>) {
  const { registry, report } = await inspectSources({}, files, reader)
  return { registry, report }
}

export function inspectRegistry(options: RegistrySourceOptions = {}) {
  return inspectSources(options, true)
}

export type LoadRegistryOptions = RegistrySourceOptions

/** Resolve includes and check their structure. Source bytes are read only for the requested item. */
async function loadSources(options: LoadRegistryOptions, selected: false | string) {
  const { registry, report } = await inspectSources(options, selected === false ? false : new Set([selected]))
  const first = report.diagnostics[0]
  if (first?.code === 'LOCAL_FILE_ERROR') throw new RegistryLocalFileError(first.filePath ?? first.registryFile, first)
  if (first?.code === 'PARSE_ERROR') throw new RegistryParseError(first.registryFile, first)
  if (!report.valid) throw new RegistryValidationError(formatRegistryDiagnostics(report), report)
  return registry
}

export async function loadRegistry(options: LoadRegistryOptions = {}): Promise<Registry> {
  const registry = await loadSources(options, false)
  for (const item of registry.items) {
    for (const file of item.files ?? []) delete file.content
  }
  return registry
}

export async function loadRegistryItem(itemName: string, options: LoadRegistryOptions = {}): Promise<RegistryItem> {
  const registry = await loadSources(options, itemName)
  const item = registry.items.find(candidate => candidate.name === itemName)
  if (!item) throw new RegistryItemNotFoundError(itemName)
  return { ...item, $schema: registryItemSchemaUrl }
}

export async function validateRegistry(options: RegistrySourceOptions = {}): Promise<RegistryValidationReport> {
  return (await inspectRegistry(options)).report
}

export function formatRegistryDiagnostics(report: RegistryValidationReport): string {
  return report.diagnostics.map(issue =>
    [issue.registryFile, issue.itemName, issue.filePath, issue.message].filter(Boolean).join(' · '),
  ).join('\n')
}
