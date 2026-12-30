import { z } from 'zod'
import {
  RegistryError, RegistryFetchError, RegistryForbiddenError, RegistryGoneError, RegistryInvalidNamespaceError,
  RegistryItemNotFoundError, RegistryMissingEnvironmentVariablesError, RegistryNotConfiguredError,
  RegistryNotFoundError, RegistryParseError, RegistryUnauthorizedError, RegistryValidationError, RegistriesIndexParseError,
  gitHubItemAddress, parseGitHubRegistry, isBuiltinNamespace, isRegistryNamespace, isRegistryItemName, registriesSchema, registryDirectory, registryItemSchema,
  registryResolvedItemsTreeSchema, registrySchema, searchResultsSchema,
  type Registry, type RegistryItem, type RegistryItemFile,
} from '../packages/registry/src'
import type * as cli from './index'
import type { AddOptions } from './commands/add'
import { developmentOnly } from './core/dependency'
import type { FictcnConfig } from './core/types'
import { publicRegistry, validateItemAddress } from './registry/addresses'
import type { RegistrySearchParams } from './registry/source'
import { readBuiltinCatalog } from './registry-metadata'

export * from '../packages/registry/src'
export {
  getShadcnRegistryIndex, getRegistryBaseColors, getRegistryBaseColor,
  getRegistryIcons, getRegistryStyles, getPresets, getPreset,
} from './registry-metadata'
export type { RegistrySearchParams }

export interface RegistryApiOptions {
  cwd?: string
  config?: Partial<FictcnConfig>
  useCache?: boolean
}

type Client = typeof cli
type Project = { cwd: string; config: FictcnConfig; useCache: boolean }

// The CLI and the public API are separate ESM/CJS entries. Normalize transport
// errors at this boundary so callers can use instanceof with either entry.
function rethrow(cause: unknown, source = ''): never {
  if (cause instanceof RegistryError) throw cause
  if (cause instanceof z.ZodError) throw new RegistryValidationError('Invalid registry data.', cause)
  if (!(cause instanceof Error)) throw cause
  const error = cause as Error & {
    code?: string; registry?: string; registryName?: string; statusCode?: number; missingVars?: string[]; itemName?: string
  }
  const address = error.registry ?? source
  if (error.itemName) throw new RegistryItemNotFoundError(error.itemName)
  if (error.code === 'NOT_CONFIGURED') throw new RegistryNotConfiguredError(error.registryName ?? null)
  if (error.code === 'MISSING_ENV_VARS') {
    throw new RegistryMissingEnvironmentVariablesError(error.registryName ?? '', error.missingVars ?? [])
  }
  if (error.code === 'PARSE_ERROR') throw new RegistryParseError(error.registry ?? publicRegistry(source), cause)
  if (error.statusCode === 401) throw new RegistryUnauthorizedError(address, cause)
  if (error.statusCode === 403) throw new RegistryForbiddenError(address, cause)
  if (error.statusCode === 404) throw new RegistryNotFoundError(address, cause)
  if (error.statusCode === 410) throw new RegistryGoneError(address, cause)
  if (error.code === 'FETCH_ERROR') throw new RegistryFetchError(address, error.statusCode, cause)
  throw cause
}

async function withProject<T>(
  options: RegistryApiOptions, run: (client: Client, project: Project) => Promise<T>, source?: string,
) {
  const client = await import('./index')
  const directory = options.cwd ?? process.cwd()
  const cwd = await client.findProjectRoot(directory).catch(() => directory)
  const current = await client.loadConfig(cwd)
  const config = options.config ? client.mergeProjectConfig(current, options.config) : current
  try {
    return await run(client, { cwd, config, useCache: options.useCache ?? false })
  } catch (error) {
    rethrow(error, source ?? config.registry)
  }
}

export async function getRegistriesConfig(cwd: string, options: { useCache?: boolean } = {}) {
  return withProject({ ...options, cwd }, async (_, { config }) => ({
    registries: { '@fict': registryDirectory[0].url, '@shadcn': registryDirectory[0].url, ...config.registries },
  }))
}

let cachedDirectory: z.infer<typeof registriesSchema> | undefined

export async function getRegistries(options?: { useCache?: boolean }) {
  if (cachedDirectory && options?.useCache !== false) return structuredClone(cachedDirectory)
  const result = registriesSchema.safeParse(registryDirectory)
  if (!result.success) throw new RegistriesIndexParseError(result.error)
  cachedDirectory = result.data
  return structuredClone(cachedDirectory)
}

export async function getRegistriesIndex(options?: { useCache?: boolean }) {
  return Object.fromEntries((await getRegistries(options)).map(entry => [entry.name, entry.url]))
}

export async function getRegistry(name: string, options: RegistryApiOptions & { searchParams?: RegistrySearchParams } = {}): Promise<Registry> {
  const registry = name.startsWith('@') ? name.replace(/\/registry$/, '') : name
  if (registry !== 'builtin' && !parseGitHubRegistry(registry) && !isRegistryNamespace(registry) && !/^(?:file|https?):\/\//.test(registry)) {
    throw new RegistryInvalidNamespaceError(name)
  }
  return withProject(options, async (client, project) => {
    // Search records deliberately omit dependencies and font configuration.
    // Catalog clients need the full item metadata, including for offline queries.
    if (registry === 'builtin' || isBuiltinNamespace(registry)) {
      const catalog = await readBuiltinCatalog()
      const items = catalog.items.map(item => ({ ...item, manifest: 'fict/' + item.name + '.json' }))
      return { ...catalog, items: items.sort((a, b) => a.name.localeCompare(b.name)) }
    }
    const [page] = await client.loadRegistryPages({ ...project, registry }, options.searchParams)
    const address = registry.startsWith('@') ? registry : publicRegistry(registry)
    const identity = { name: address, homepage: address }
    const raw = page.raw
    if (!Array.isArray(raw) || raw.every(item => typeof item?.type === 'string' && item.type.startsWith('registry:'))) {
      const parsed = registrySchema.safeParse(Array.isArray(raw) ? { ...identity, items: raw } : raw)
      if (parsed.success) return parsed.data
      throw new RegistryParseError(address, parsed.error)
    }
    // Legacy Fict indexes use ui-component/block/theme and carry only a
    // font name. Keep that fallback separate from portable registry indexes.
    const fonts = new Map(client.builtinRegistryFonts.map(item => [item.name, item.font]))
    for (const item of raw) {
      if (item?.type === 'registry:font' && item.font !== undefined) fonts.set(item.name, item.font)
    }
    return registrySchema.parse({
      ...identity,
      items: page.records.map(record => {
        const name = record.name.replace(/^@[\w-]+\//, '')
        const kind = record.kind === 'component' ? record.subtype ?? 'ui' : record.kind === 'theme' ? 'style' : record.kind
        const type = record.type ?? 'registry:' + kind
        return {
          name, type, description: record.description,
          ...(record.title && { title: record.title }),
          ...(type === 'registry:font' && { font: fonts.get(name) }),
        }
      }),
    })
  }, registry)
}

async function view(items: string[], options: RegistryApiOptions, dependencies: boolean): Promise<RegistryItem[]> {
  if (!items.length) return []
  return withProject(options, async (client, project) => {
    const manifests = await client.runView({ ...project, items, dependencies })
    return manifests.map(item => registryItemSchema.parse(item))
  })
}

export function getRegistryItems(items: string[], options: RegistryApiOptions = {}) {
  return view(items, options, false)
}

// Combine portable metadata in dependency order. Never follow inherited keys
// or assign a registry-supplied property via an object prototype setter.
function mergeMetadata(base: unknown, value: unknown): unknown {
  if (Array.isArray(value)) return Array.isArray(base) ? [...base, ...value] : value
  if (!value || typeof value !== 'object') return value
  const result = new Map(base && typeof base === 'object' && !Array.isArray(base) ? Object.entries(base) : [])
  for (const [name, child] of Object.entries(value)) result.set(name, mergeMetadata(result.get(name), child))
  return Object.fromEntries(result)
}

export async function resolveRegistryItems(items: string[], options: RegistryApiOptions = {}) {
  const manifests = await view(items, options, true)
  const metadata: Record<string, unknown> = {}
  const files = new Map<string, RegistryItemFile>()
  for (const item of manifests) {
    for (const field of ['css', 'cssVars', 'tailwind', 'envVars'] as const) {
      if (item[field]) metadata[field] = mergeMetadata(metadata[field], item[field])
    }
    for (const file of item.files ?? []) {
      const destination = file.target ?? file.path
      const previous = files.get(destination)
      if (previous && file.content !== previous.content) {
        throw new RegistryValidationError('Conflicting registry targets: ' + destination)
      }
      files.set(destination, file)
    }
  }
  const dependencies = new Set(manifests.flatMap(item => item.dependencies ?? []))
  const tools = manifests.flatMap(item => item.devDependencies ?? [])
  const docs = manifests.flatMap(item => item.docs ? [item.docs] : [])
  return registryResolvedItemsTreeSchema.parse({
    ...metadata,
    dependencies: [...dependencies], devDependencies: developmentOnly(dependencies, tools),
    files: [...files.values()], fonts: manifests.filter(item => item.type === 'registry:font'),
    ...(docs.length && { docs: docs.join('\n\n') }),
  })
}

export async function addRegistryItems(items: string[], options: Omit<AddOptions, 'components' | 'all'> = {}) {
  if (!items.length) return
  await withProject(options, async (client, project) => {
    await client.runAdd({ ...options, ...project, components: items })
  })
}

export interface SearchRegistriesOptions extends RegistryApiOptions, RegistrySearchParams {
  continueOnError?: boolean
}

function sourceLabel(source: string) {
  if (source === 'builtin') return '@fict'
  return parseGitHubRegistry(source) || isRegistryNamespace(source) || validateItemAddress(source) ? source : publicRegistry(source)
}

function addArgument(source: string, name: string, manifest?: string) {
  if (!isRegistryItemName(name)) throw new RegistryValidationError('Invalid registry item name.')
  const github = parseGitHubRegistry(source)
  if (github) return gitHubItemAddress(github, name)
  if (isRegistryNamespace(source)) return source + '/' + name
  if (!validateItemAddress(source)) return name
  const url = new URL(source)
  if (!url.pathname.endsWith('.json')) url.pathname = url.pathname.replace(/\/?$/, '/')
  return new URL(manifest ?? name + '.json', url).href
}

export async function searchRegistries(registries: string[], options: SearchRegistriesOptions = {}) {
  return withProject(options, async (client, project) => {
    const failures = new Set<string>()
    const sources = registries.length ? registries : Object.keys(project.config.registries ?? {})
    const result = await client.searchRegistry(options.query ?? '', {
      ...project, registries: sources, type: options.types?.join(',') || undefined, includeSource: true,
      limit: options.limit === 0 ? Number.MAX_SAFE_INTEGER : options.limit, offset: options.offset,
      onUnavailable: options.continueOnError ? registry => { failures.add(registry) } : undefined,
    })
    const errors = [...new Set(sources)].filter(source => failures.has(source)).map(source => ({
      registry: sourceLabel(source), message: 'Registry unavailable.',
    }))
    return searchResultsSchema.parse({
      pagination: result.pagination,
      items: result.items.map(entry => {
        const name = entry.name.replace(/^@[\w-]+\//, '')
        const registry = sourceLabel(entry.registry ?? 'builtin')
        return {
          name, title: entry.title, description: entry.description, type: entry.type, registry,
          addCommandArgument: addArgument(registry, name, entry.manifest),
        }
      }),
      ...(errors.length && { errors }),
    })
  }, registries[0])
}
