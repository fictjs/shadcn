import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { gitHubItemAddress, githubRegistrySession, parseGitHubItem, parseGitHubRegistry } from '../../packages/registry/src/github'
import { registrySchemaUrl } from '../../packages/registry/src/urls'
import {
  registryItemCssSchema, registryItemCssVarsSchema, registryItemTailwindSchema,
  registryItemTypeSchema, registryPaginationSchema, type Registry,
} from '../../packages/registry/src/schema'
import { registryEnvVars } from '../../packages/registry/src/environment'
import { registryFileTarget, sanitizeRemoteTemplatePath } from '../../packages/registry/src/target'
import { renderRegistryFont } from '../../packages/registry/src/font'
import { renderRegistryCss } from '../../packages/registry/src/css'
import { isBuiltinNamespace, isRegistryItemName } from '../../packages/registry/src/namespace'
import type { FictcnConfig } from '../core/types'
import { isItemAddress, itemAddress, publicRegistry } from './addresses'
import { fetchNamespace, loadNamespacedEntries, namespaceEnvironment } from './namespaces'
import { transformIcons } from '../core/icon-transform'
import { assertPackageSpec, packageName } from '../core/dependency'
import { resolvePathWithinRoot } from '../core/io'
import { loadConfig } from '../core/config'
import { findProjectRoot } from '../core/project'
import { DEFAULT_CONFIG } from '../core/constants'
import { componentIcons, exampleIcons } from './builtin/component-icons'
import { createTemplateContext, remapRegistryImports } from './context'
import { builtinExamples } from './examples'
import { builtinFonts } from './builtin/fonts'
import { builtinBlocks, builtinComponents, builtinThemes, builtinLibrary, toRegistryMap } from './builtin'
import type { RegistryEntry, RegistryEntryType, RegistryItemType, RegistryTemplateFile } from './types'

export { registryFileTarget }
export type RegistryCatalogKind = 'component' | 'block' | 'theme'

export interface RegistryCatalogRecord {
  kind: RegistryCatalogKind | 'example' | 'font' | 'base'
  manifest?: string
  type?: RegistryItemType
  subtype?: 'hook' | 'lib'
  name: string
  title?: string
  description: string
}

export interface RegistrySourceOptions {
  cwd?: string
  registry?: string
  config?: FictcnConfig
  useCache?: boolean
}

export interface RegistryDataset {
  source: string
  catalog?: RemoteCatalog
  requestedNames?: string[]
  addresses?: Map<string, string>
  components: Record<string, RegistryEntry>
  blocks: Record<string, RegistryEntry>
  themes: Record<string, RegistryEntry>
}

const REMOTE_REGISTRY_TIMEOUT_MS = readPositiveIntEnv('FICTCN_REGISTRY_TIMEOUT_MS', 10_000)
const REMOTE_REGISTRY_RETRIES = readPositiveIntEnv('FICTCN_REGISTRY_RETRIES', 2)
const REMOTE_REGISTRY_RETRY_DELAY_MS = readPositiveIntEnv('FICTCN_REGISTRY_RETRY_DELAY_MS', 250)
const REMOTE_REGISTRY_CACHE_TTL_MS = readPositiveIntEnv('FICTCN_REGISTRY_CACHE_TTL_MS', 10_000)
const REMOTE_REGISTRY_FETCH_CONCURRENCY = readPositiveIntEnv('FICTCN_REGISTRY_FETCH_CONCURRENCY', 16)
const ALLOWED_REMOTE_PROTOCOLS = new Set(['http:', 'https:', 'file:'])

const remoteRegistryCache = new Map<
  string,
  {
    expiresAt: number
    catalog: RemoteCatalog
  }
>()

const remoteRegistryFileCache = new Map<
  string,
  {
    expiresAt: number
    content: string
  }
>()

const catalogOnly = Symbol('catalog-only')
interface RemoteRegistryEntry {
  [catalogOnly]?: true
  name?: unknown
  title?: unknown
  manifest?: unknown
  description?: unknown
  type?: unknown
  version?: unknown
  dependencies?: unknown
  subtype?: unknown
  devDependencies?: unknown
  registryDependencies?: unknown
  files?: unknown
  author?: unknown
  docs?: unknown
  categories?: unknown
  extends?: unknown
  meta?: unknown
  config?: unknown
  font?: unknown
  envVars?: unknown
  tailwind?: unknown
  cssVars?: unknown
  css?: unknown
}

interface RemoteCatalog {
  entries: RemoteRegistryEntry[]
  pagination?: Registry['pagination']
  raw: unknown
}

interface RemoteRegistryContainer {
  $schema?: unknown
  entries?: unknown
  items?: unknown
}

interface NormalizeRemoteEntryOptions {
  requireFiles: boolean
  registryUrl: string
  useCache?: boolean
  reference?: string
}

export interface RegistryCatalogOptions extends RegistrySourceOptions {
  registries?: string[]
  onUnavailable?: (source: string) => void
}

export interface RegistrySearchParams {
  query?: string
  types?: string[]
  limit?: number
  offset?: number
}

export interface RegistryPage {
  source: string
  multiple?: boolean
  records: RegistryCatalogRecord[]
  pagination?: Registry['pagination']
  raw?: unknown
}

export async function loadRegistryCatalog(options: RegistryCatalogOptions = {}): Promise<RegistryCatalogRecord[]> {
  return (await loadRegistryPages(options)).flatMap(page => page.records)
}

export async function loadRegistryPages(options: RegistryCatalogOptions = {}, search?: RegistrySearchParams): Promise<RegistryPage[]> {
  const config = options.config ?? await registryConfig(options)
  const sources = new Set<string>(options.registries)
  if (options.registry) sources.add(options.registry)
  if (!sources.size) {
    sources.add(config.registry)
    for (const name of Object.keys(config.registries ?? {})) sources.add(name)
  }
  const params = new URLSearchParams()
  if (search?.query) params.set('q', search.query)
  if (search?.types?.length) params.set('type', search.types.join(','))
  if (search?.limit !== undefined) {
    const limit = search.limit + (sources.size > 1 ? search.offset ?? 0 : 0)
    params.set('limit', String(Math.min(Number.MAX_SAFE_INTEGER, limit)))
  }
  if (search?.offset !== undefined && sources.size === 1) params.set('offset', String(search.offset))

  // Query dynamic endpoints concurrently. Paginate a combined result once, preserving source order.
  const pages = await mapWithConcurrency([...sources], Math.min(8, REMOTE_REGISTRY_FETCH_CONCURRENCY),
    async registry => {
      try {
        const page = await catalogForSource({ ...options, config, registry, search: params, requireFiles: false })
        page.multiple = sources.size > 1
        return page
      } catch (error) {
        if (!options.onUnavailable) throw error
        options.onUnavailable(registry)
        return null
      }
    })
  return pages.filter((page): page is RegistryPage => page !== null)
}

async function catalogForSource(options: RegistryDatasetOptions): Promise<RegistryPage> {
  const dataset = await loadRegistryDataset(options)
  const records: RegistryCatalogRecord[] = []
  records.push(...toCatalogRecords(Object.values(dataset.components), 'component'))
  records.push(...toCatalogRecords(Object.values(dataset.blocks), 'block'))
  records.push(...toCatalogRecords(Object.values(dataset.themes), 'theme'))
  const { pagination, raw } = dataset.catalog ?? {}
  if (pagination && dataset.catalog) {
    const prefix = dataset.source.startsWith('@') ? dataset.source + '/' : ''
    const order = new Map(dataset.catalog.entries.map((item, index) => [prefix + item.name, index]))
    records.sort((a, b) => order.get(a.name)! - order.get(b.name)!)
  } else {
    records.sort((left, right) => left.name.localeCompare(right.name))
  }
  return { records, source: dataset.source, pagination, raw }
}

interface RegistryDatasetOptions extends RegistrySourceOptions {
  requireFiles: boolean
  search?: URLSearchParams
  namedOnly?: boolean
  names?: readonly string[]
}

export async function loadRegistryDataset(options: RegistryDatasetOptions): Promise<RegistryDataset> {
  const config = options.config ?? await registryConfig(options)
  const source = options.registry?.trim() || config.registry
  const environment = namespaceEnvironment(options.cwd)
  const direct = new Map<string, RegistryEntry>()
  const addresses = new Map<string, string>()
  const requestedNames: string[] = []
  const qualified: string[] = []
  const plain: string[] = []
  const originals = new Set(options.names)
  const pending = new Set(originals)
  const github = new Map<string, ReturnType<typeof githubRegistrySession>>()
  const configured = (name: string) => config.registryItems && Object.hasOwn(config.registryItems, name)
    ? config.registryItems[name] : undefined
  for (const input of pending) {
    const supplied = originals.has(input) && !options.namedOnly && !configured(input)
    // Three-segment names can also belong to a custom catalog. Only interpret
    // explicit shorthand against the built-in registry, never names from a lock.
    const directInput = supplied && (isItemAddress(input) || source === 'builtin' && !builtinLibrary[input] && parseGitHubItem(input))
    const explicit = Boolean(directInput)
    const addressInput = explicit ? input : configured(input)
    if (!addressInput) {
      if (originals.has(input)) requestedNames.push(input)
      if (input.startsWith('@')) qualified.push(input)
      else plain.push(input)
      continue
    }
    const githubItem = parseGitHubItem(addressInput)
    if (githubItem) {
      const { item, registry: name } = githubItem
      if (!explicit && item !== input) throw new Error('Expected a matching GitHub registry item name.')
      if (originals.has(input)) requestedNames.push(item)
      if (addresses.get(item) === addressInput) continue
      const session = github.get(name) ?? githubRegistrySession(name)
      github.set(name, session)
      for (const entry of await session.items([item])) {
        const address = gitHubItemAddress(session.source, entry.name)
        const stored = addresses.get(entry.name) ?? configured(entry.name)
        if (stored && stored !== address) throw new Error('Conflicting registry sources for ' + entry.name + '.')
        if (entry.files?.some(file => typeof file.content !== 'string')) throw new Error('Missing GitHub source file.')
        const result = await normalizeRemoteEntry(entry, {
          requireFiles: options.requireFiles, registryUrl: 'https://raw.githubusercontent.com/',
        })
        if (!result) throw new Error('Invalid registry item ' + entry.name + '.')
        addresses.set(entry.name, address)
        direct.set(entry.name, { ...result, source: address })
        for (const child of result.registryDependencies) {
          if (!direct.has(child) && configured(child)) pending.add(child)
        }
      }
      continue
    }
    const { address, url } = itemAddress(addressInput, options.cwd ?? process.cwd())
    const { entries: payload } = await fetchRemoteRegistryEntriesWithRetry(url)
    const name = normalizeString(payload[0]?.name)
    if (payload.length !== 1 || !name || !isRegistryItemName(name) || (!explicit && name !== input)) {
      throw new Error('Expected a single registry manifest with a matching name.')
    }
    const stored = addresses.get(name) ?? configured(name)
    if (stored && stored !== address) throw new Error('Conflicting registry sources for ' + name + '.')
    const result = await normalizeRemoteEntry(payload[0], { requireFiles: options.requireFiles, useCache: options.useCache, registryUrl: url })
    if (!result) throw new Error('Invalid registry item ' + name + '.')
    addresses.set(name, address)
    direct.set(name, { ...result, source: address })
    if (originals.has(input)) requestedNames.push(name)
    for (const dependency of result.registryDependencies) {
      if (!direct.has(dependency) && configured(dependency)) pending.add(dependency)
    }
  }
  for (const item of direct.values()) {
    for (const name of item.registryDependencies) {
      if (direct.has(name)) continue
      if (name.startsWith('@')) qualified.push(name)
      else if (isRegistryItemName(name)) plain.push(name)
      else throw new Error('Unknown registry dependency in ' + item.name + '.')
    }
  }
  let catalog: RemoteCatalog | undefined
  let entries: RegistryEntry[] = []
  if (!options.requireFiles && parseGitHubRegistry(source)) {
    const raw = await githubRegistrySession(source).catalog()
    catalog = parseCatalog(raw)
    entries = await normalizeRemoteEntries(catalog.entries, {
      requireFiles: false, registryUrl: 'https://raw.githubusercontent.com/',
    })
  } else if (source.startsWith('@') && !options.requireFiles && !isBuiltinNamespace(source)) {
    const { payload, url } = await fetchNamespace(config, source, 'registry', REMOTE_REGISTRY_TIMEOUT_MS, environment, options.search)
    catalog = parseCatalog(payload)
    const items = await normalizeRemoteEntries(catalog.entries, { requireFiles: false, registryUrl: url })
    entries = items.map(item => ({ ...item, name: source + '/' + item.name }))
  } else if (source === 'builtin' || isBuiltinNamespace(source)) {
    entries = [...builtinComponents, ...builtinExamples(options.requireFiles, options.names ? plain : undefined), ...builtinBlocks, ...builtinThemes, ...builtinFonts]
    if (isBuiltinNamespace(source) && !options.requireFiles) {
      entries = entries.map(item => ({ ...item, name: source + '/' + item.name }))
    }
  } else if (plain.length || !options.names || !options.names.length) {
    const result = await fetchRemoteRegistryEntries(source, { ...options, names: options.names ? plain : undefined })
    entries = result.normalized
    catalog = result.catalog
    if (options.requireFiles) {
      for (const item of entries) {
        if (item.files.length || item.bundle) qualified.push(...item.registryDependencies.filter(name => name.startsWith('@')))
      }
    }
  }

  if (qualified.length) {
    const extra = await loadNamespacedEntries(config, qualified, REMOTE_REGISTRY_TIMEOUT_MS, environment, async (payload, url, reference) => {
      return normalizeRemoteEntry(payload as RemoteRegistryEntry, { requireFiles: options.requireFiles, useCache: options.useCache, registryUrl: url, reference })
    })
    // Explicit names always win over the fallback inherited by a namespace.
    const defaults = new Set(extra.map(entry => entry.name))
    entries = [...extra, ...entries.filter(item => item.files.length || !defaults.has(item.name))]
  }
  if (direct.size) {
    entries = [...entries.filter(item => !direct.has(item.name)), ...direct.values()]
  }
  return {
    source,
    ...(catalog && { catalog }),
    ...(direct.size && { requestedNames, addresses }),
    components: toRegistryMap(entries.filter(entry => entry.type === 'ui-component')),
    blocks: toRegistryMap(entries.filter(entry => entry.type === 'block')),
    themes: toRegistryMap(entries.filter(entry => entry.type === 'theme')),
  }
}

export function resolveEntryKinds(dataset: RegistryDataset, name: string): RegistryCatalogKind[] {
  const kinds: RegistryCatalogKind[] = []
  if (dataset.components[name]) kinds.push('component')
  if (dataset.blocks[name]) kinds.push('block')
  if (dataset.themes[name]) kinds.push('theme')
  return kinds
}

function toCatalogRecords(entries: RegistryEntry[], kind: RegistryCatalogKind): RegistryCatalogRecord[] {
  return entries.filter(entry => entry.registryType !== 'registry:internal').map(entry => ({
    kind: entry.example ? 'example' : entry.registryType === 'registry:font' ? 'font'
      : entry.registryType === 'registry:base' ? 'base' : kind,
    ...(entry.registryType && { type: entry.registryType }),
    ...(entry.manifest && { manifest: entry.manifest }),
    subtype: entry.subtype ?? moduleSubtype(entry.files[0]?.path),
    name: entry.name,
    ...(entry.title && { title: entry.title }),
    description: entry.description,
  }))
}

function moduleSubtype(file = '') {
  if (/^(?:src\/lib|\{\{libDir\}\})\/hooks\//.test(file)) return 'hook' as const
  if (/^(?:src\/lib|\{\{libDir\}\})\//.test(file)) return 'lib' as const
  return undefined
}

async function registryConfig(options: RegistrySourceOptions): Promise<FictcnConfig> {
  const root = await findProjectRoot(options.cwd ?? process.cwd()).catch(() => null)
  return root ? loadConfig(root) : DEFAULT_CONFIG
}

async function fetchRemoteRegistryEntries(source: string, options: RegistryDatasetOptions) {
  const candidates = resolveRegistryUrls(source)
  let lastError: RegistryFetchError | null = null

  for (let index = 0; index < candidates.length; index += 1) {
    const url = candidates[index]
    try {
      return await fetchRemoteRegistryEntriesFromUrl(url, options)
    } catch (error) {
      const wrapped = toRegistryFetchError(url, error)
      lastError = wrapped

      const hasFallback = index + 1 < candidates.length
      if (hasFallback && wrapped.statusCode === 404) {
        continue
      }

      throw wrapped
    }
  }

  throw (
    lastError ??
    new RegistryFetchError(`Failed to fetch registry from ${publicRegistry(source)}`, {
      retryable: false,
    })
  )
}

async function fetchRemoteRegistryEntriesFromUrl(url: string, options: RegistryDatasetOptions) {
  const endpoint = new URL(url)
  // Directory indexes and index.json are static legacy Fict sources. Never
  // append a user's query to a signed URL or alter its cache key.
  if (options.search && endpoint.protocol !== 'file:' && !endpoint.search && endpoint.pathname.endsWith('/registry.json')) {
    endpoint.search = options.search.toString()
    url = endpoint.href
  }
  const now = Date.now()
  const cacheable = options.useCache !== false && !url.startsWith('file:') && !endpoint.search
  const cached = cacheable ? remoteRegistryCache.get(url) : undefined
  let catalog: RemoteCatalog
  if (cached && cached.expiresAt > now) catalog = cached.catalog
  else {
    catalog = await fetchRemoteRegistryEntriesWithRetry(url)
    if (cacheable) remoteRegistryCache.set(url, { catalog, expiresAt: now + REMOTE_REGISTRY_CACHE_TTL_MS })
  }
  const normalized = options.requireFiles
    ? await loadRemoteItems(catalog.entries, url, options.names, options.useCache)
    : await normalizeRemoteEntries(catalog.entries, { requireFiles: false, registryUrl: url })
  if (!normalized.length && (catalog.entries.length || options.requireFiles || Array.isArray(catalog.raw))) {
    throw new RegistryFetchError('Remote registry payload did not contain valid entries.')
  }
  return { normalized, catalog }
}

async function fetchRemoteRegistryEntriesWithRetry(url: string): Promise<RemoteCatalog> {
  let attempt = 0
  let lastError: RegistryFetchError | null = null

  while (attempt <= REMOTE_REGISTRY_RETRIES) {
    try {
      return await fetchRemoteRegistryEntriesOnce(url)
    } catch (error) {
      const wrapped = toRegistryFetchError(url, error)
      lastError = wrapped

      const canRetry = wrapped.retryable && attempt < REMOTE_REGISTRY_RETRIES
      if (!canRetry) {
        throw wrapped
      }

      const delayMs = REMOTE_REGISTRY_RETRY_DELAY_MS * (attempt + 1)
      await wait(delayMs)
      attempt += 1
    }
  }

  throw new RegistryFetchError(`Failed to fetch registry from ${publicRegistry(url)}`, {
    cause: lastError,
  })
}

async function fetchRemoteRegistryEntriesOnce(url: string): Promise<RemoteCatalog> {
  const rawPayload = await fetchRemoteTextOnce(url, 'application/json')
  let payload: unknown
  try {
    payload = JSON.parse(rawPayload) as unknown
  } catch {
    throw new SyntaxError(`Registry response from ${publicRegistry(url)} is not valid JSON.`)
  }

  return parseCatalog(payload)
}

function parseCatalog(raw: unknown): RemoteCatalog {
  const data = record(raw)
  if (Array.isArray(data?.include) && data.include.length) {
    throw new Error('A registry endpoint must serve a flattened catalog. Build the registry before serving it.')
  }
  const pagination = data?.pagination === undefined ? undefined : registryPaginationSchema.parse(data.pagination)
  return { entries: unwrapRemoteEntries(raw), pagination, raw }
}

function resolveRegistryUrls(source: string): string[] {
  let parsed: URL
  try {
    parsed = new URL(source)
  } catch {
    throw new Error(`Unsupported registry source. Use "builtin" or a valid URL.`)
  }

  if (!ALLOWED_REMOTE_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`Unsupported registry protocol "${parsed.protocol}". Use http(s) or file URLs.`)
  }

  if (parsed.pathname.endsWith('.json')) {
    return [parsed.toString()]
  }

  const baseWithSlash = parsed.toString().endsWith('/') ? parsed.toString() : `${parsed.toString()}/`
  const indexUrl = new URL('index.json', baseWithSlash).toString()
  const registryUrl = new URL('registry.json', baseWithSlash).toString()

  if (indexUrl === registryUrl) {
    return [indexUrl]
  }

  return [indexUrl, registryUrl]
}

function unwrapRemoteEntries(payload: unknown): RemoteRegistryEntry[] {
  if (Array.isArray(payload)) {
    return payload as RemoteRegistryEntry[]
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Remote registry payload must be an array or an object containing an array field.')
  }

  const item = payload as RemoteRegistryEntry
  if (normalizeString(item.name) && normalizeRemoteEntryType(item.type)) return [item]
  const container = payload as RemoteRegistryContainer
  if (Array.isArray(container.entries)) {
    return container.entries as RemoteRegistryEntry[]
  }
  if (Array.isArray(container.items)) {
    const items = container.items as RemoteRegistryEntry[]
    if (container.$schema !== registrySchemaUrl && container.$schema !== 'https://ui.shadcn.com/schema/registry.json') return items
    // Standard build catalogs describe author-side file paths. Only item
    // manifests contain distributable contents and install destinations.
    return items.map(entry => Array.isArray(entry?.files) && entry.files.some(file => file?.content === undefined)
      ? { ...entry, files: undefined, [catalogOnly]: true } : entry)
  }

  throw new Error('Remote registry payload must provide an "entries" or "items" array.')
}

function manifestPath(value: unknown, name: string) {
  // A directory can serve item manifests from a child folder, always on the same origin.
  if (typeof value !== 'string' || !isRegistryItemName(value) ||
      (value !== name + '.json' && !value.endsWith('/' + name + '.json'))) {
    throw new Error('Invalid registry manifest path for ' + name + '.')
  }
  return value
}

function portableType(type: unknown): RegistryItemType | undefined {
  if (typeof type !== 'string' || !type.toLowerCase().startsWith('registry:')) return
  return registryItemTypeSchema.safeParse(type.toLowerCase()).data
}

function record(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>
}

function isBundle(entry: RemoteRegistryEntry) {
  return (entry.type === 'registry:item' || entry.type === 'registry:base' || entry.type === 'registry:internal') &&
    (Boolean(record(entry.tailwind)?.config) || Object.keys(record(entry.envVars) ?? {}).length > 0 || mergeStringArrays(
      entry.registryDependencies, entry.dependencies, entry.devDependencies,
    ).length > 0)
}

// A public index can contain just { name, type, description }. Fetch sibling
// item manifests in dependency order without downloading unrelated examples.
// Inline registries and catalogs with referenced source files work as before.
async function loadRemoteItems(
  entries: RemoteRegistryEntry[],
  registryUrl: string,
  names?: readonly string[],
  useCache?: boolean,
): Promise<RegistryEntry[]> {
  const catalog = await normalizeRemoteEntries(entries, { requireFiles: false, registryUrl })
  const byName = new Map<string, RemoteRegistryEntry[]>()
  for (const entry of entries) {
    const name = normalizeString(entry?.name)
    if (!name || !normalizeRemoteEntryType(entry.type)) continue
    const group = byName.get(name) ?? []
    group.push(entry)
    byName.set(name, group)
  }

  const requested = new Set(names ?? byName.keys())
  const loaded = new Map<string, RegistryEntry>()
  const inherited = new Map<string, RegistryEntry>()
  const seen = new Set<string>()
  while (requested.size) {
    const batch = [...requested].flatMap(name => byName.get(name) ?? [])
    const defaults: RegistryEntry[] = []
    for (const name of requested) {
      seen.add(name)
      // A custom catalog can override individual controls and use the Fict
      // library for the rest. Never fetch an arbitrary URL from a dependency.
      if (!byName.has(name) && builtinLibrary[name]) {
        const entry = { ...builtinLibrary[name], source: 'builtin' }
        defaults.push(entry)
        inherited.set(name, entry)
      }
    }
    requested.clear()
    const items = await mapWithConcurrency(batch, REMOTE_REGISTRY_FETCH_CONCURRENCY, async entry => {
      const name = normalizeString(entry.name)!
      let item = entry
      // An explicit manifest is authoritative. A compact index can include
      // dependency edges and font metadata without the actual install files.
      const inline = isBundle(entry) || entry.css || entry.cssVars || entry.font
      if (entry.files === undefined && (entry.manifest !== undefined || entry[catalogOnly] || !inline)) {
        if (!isRegistryItemName(name)) {
          throw new Error(`Invalid registry item name "${name}".`)
        }
        const manifest = manifestPath(entry.manifest ?? `${name}.json`, name)
        const raw = await readRemoteRegistryFile(manifest, registryUrl, useCache)
        const detail = JSON.parse(raw) as RemoteRegistryEntry
        if (detail?.name !== name || normalizeRemoteEntryType(detail.type) !== normalizeRemoteEntryType(entry.type) ||
            (portableType(entry.type) && portableType(detail.type) !== portableType(entry.type))) {
          throw new Error(`Registry item "${name}" does not match its index entry.`)
        }
        item = { ...entry, ...detail }
      }
      const result = await normalizeRemoteEntry(item, { requireFiles: true, registryUrl, useCache })
      if (!result) throw new Error(`Registry item "${name}" has no usable files.`)
      return result
    })
    for (const item of [...defaults, ...items]) {
      loaded.set(`${item.type}:${item.name}`, item)
      for (const dependency of item.registryDependencies) {
        if (dependency.startsWith('@')) continue
        if (!byName.has(dependency) && !builtinLibrary[dependency]) throw new Error(`Unknown registry dependency "${dependency}" in "${item.name}".`)
        if (!seen.has(dependency)) requested.add(dependency)
      }
    }
  }
  // Preserve the full catalog for unknown-item diagnostics and kind resolution.
  return [...catalog.map(item => loaded.get(`${item.type}:${item.name}`) ?? item), ...inherited.values()]
}

async function normalizeRemoteEntries(
  entries: RemoteRegistryEntry[],
  options: NormalizeRemoteEntryOptions,
): Promise<RegistryEntry[]> {
  const normalized = await mapWithConcurrency(entries, REMOTE_REGISTRY_FETCH_CONCURRENCY, entry => {
    return normalizeRemoteEntry(entry, options)
  })

  return normalized.filter((entry): entry is RegistryEntry => entry !== null)
}

async function normalizeRemoteEntry(
  entry: RemoteRegistryEntry,
  options: NormalizeRemoteEntryOptions,
): Promise<RegistryEntry | null> {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const name = normalizeString(entry.name)
  const type = normalizeRemoteEntryType(entry.type)

  if (!name || !type) {
    return null
  }

  const files = await normalizeRemoteFiles(entry.files, type, options)
  const font = options.requireFiles && entry.type === 'registry:font' ? renderRegistryFont(name, entry.font) : undefined
  if (options.requireFiles && (font || entry.css || entry.cssVars)) {
    if (!isRegistryItemName(name)) throw new Error('Invalid registry style name.')
    const content = [font?.css, renderRegistryCss(entry)].filter(Boolean).join('\n\n')
    // A previously rendered manifest already carries the generated sheet.
    const rendered = files.some(file => file.path.endsWith('.css') &&
      file.content(createTemplateContext(DEFAULT_CONFIG)).trim() === content)
    if (content && !rendered) files.push({
      path: '{{themesDir}}/registry/' + (options.reference ?? name) + '.css',
      content: () => content,
    })
  }
  if (options.requireFiles && files.length === 0 && !isBundle(entry)) {
    return null
  }

  const dependencies = mergeStringArrays(entry.dependencies)
  const devDependencies = mergeStringArrays(entry.devDependencies)
  if (font && !dependencies.includes(font.dependency)) dependencies.push(font.dependency)
  if (options.requireFiles) [...dependencies, ...devDependencies].forEach(assertPackageSpec)

  let designDependencies: RegistryEntry['designDependencies']
  if (files.some(file => file.iconPlaceholders)) {
    designDependencies = design => [
      '@fictjs/shadcn-icons',
      ...design.iconLibrary === 'hugeicons' ? ['@hugeicons/core-free-icons@1.2.1'] : [],
    ].filter(spec => !dependencies.some(dep => packageName(dep) === packageName(spec)))
  }
  // A JSON manifest contains the rendered default glyphs. Only restore the
  // selector for an exact copy, never for a third-party library by name alone.
  const glyphs = name === componentIcons.name ? componentIcons : name === exampleIcons.name ? exampleIcons : null
  if (glyphs && entry.type === 'registry:lib' && files.length === 1 && files[0].path === glyphs.files[0].path) {
    const context = createTemplateContext(DEFAULT_CONFIG)
    if (files[0].content(context) === glyphs.files[0].content(context)) {
      files[0] = glyphs.files[0]
      designDependencies = glyphs.designDependencies
    }
  }

  return {
    name,
    type,
    registryType: portableType(entry.type),
    manifest: entry.manifest !== undefined ? manifestPath(entry.manifest, name) : undefined,
    font: font?.font,
    baseConfig: entry.type === 'registry:base' ? record(entry.config) : undefined,
    metadata: {
      ...(entry.envVars !== undefined && { envVars: registryEnvVars(entry.envVars) }),
      ...(entry.css !== undefined && { css: registryItemCssSchema.parse(entry.css) }),
      ...(entry.cssVars !== undefined && { cssVars: registryItemCssVarsSchema.parse(entry.cssVars) }),
      ...(entry.tailwind !== undefined && { tailwind: registryItemTailwindSchema.parse(entry.tailwind) }),
      ...(typeof entry.author === 'string' && { author: entry.author }),
      ...(typeof entry.docs === 'string' && { docs: entry.docs }),
      ...(typeof entry.extends === 'string' && { extends: entry.extends }),
      ...(Array.isArray(entry.categories) && { categories: normalizeStringArray(entry.categories) }),
      ...(record(entry.meta) && { meta: record(entry.meta) }),
    },
    ...(entry.type === 'registry:item' || isBundle(entry) ? { bundle: true as const } : {}),
    ...(entry.type === 'registry:example' ? { example: true as const } : {}),
    subtype: entry.type === 'registry:hook' || entry.type === 'hook' || entry.subtype === 'hook' ? 'hook'
      : entry.type === 'registry:lib' || entry.type === 'lib' || entry.subtype === 'lib' ? 'lib' : undefined,
    version: normalizeString(entry.version) ?? '0.0.0',
    title: normalizeString(entry.title) ?? undefined,
    description: normalizeString(entry.description) ?? '',
    dependencies,
    ...(devDependencies.length && { devDependencies }),
    designDependencies,
    registryDependencies: normalizeStringArray(entry.registryDependencies),
    files,
  }
}

async function normalizeRemoteFiles(
  value: unknown,
  entryType: RegistryEntryType,
  options: NormalizeRemoteEntryOptions,
): Promise<RegistryTemplateFile[]> {
  if (!options.requireFiles || !Array.isArray(value)) {
    return []
  }

  const files = await mapWithConcurrency(value, REMOTE_REGISTRY_FETCH_CONCURRENCY, file => {
    return normalizeRemoteFile(file, entryType, options.registryUrl, options.useCache)
  })

  return files.filter((file): file is RegistryTemplateFile => file !== null)
}

async function normalizeRemoteFile(
  value: unknown,
  entryType: RegistryEntryType,
  registryUrl: string,
  useCache?: boolean,
): Promise<RegistryTemplateFile | null> {
  if (!value || typeof value !== 'object') {
    return null
  }

  const file = value as {
    path?: unknown
    target?: unknown
    type?: unknown
    content?: unknown
  }

  const sourcePath = normalizeString(file.path)
  if (!sourcePath) {
    return null
  }

  const registryType = portableType(file.type)
  if ((registryType === 'registry:page' || registryType === 'registry:file') && file.target === undefined) {
    throw new Error(`A ${registryType} file requires an explicit target.`)
  }
  // Published examples include the default destination for schema consumers.
  // Retain layout remapping when it mirrors the canonical Fict example path.
  const example = file.type === 'registry:page' && file.target === sourcePath && sourcePath.startsWith('src/examples/')
  const targetPath = file.target === undefined || example
    ? normalizeRemoteFilePath(sourcePath, entryType, file.type)
    : registryFileTarget(file.target)
  const content =
    typeof file.content === 'string' ? file.content : await readRemoteRegistryFile(sourcePath, registryUrl, useCache)

  // Only opt in through the dedicated placeholder import. An application
  // component with the same local name should never be silently replaced.
  if (/\.[jt]sx$/.test(targetPath) && content.includes('IconPlaceholder')) {
    const lucide = transformIcons(content, { iconLibrary: 'lucide', file: targetPath, dedicatedImport: true })
    if (lucide !== content) return {
      path: targetPath, registryType, iconPlaceholders: true,
      ...(file.target !== undefined && { explicitTarget: true as const }),
      content: context => {
        const iconLibrary = context.config.design?.iconLibrary ?? 'lucide'
        const rendered = iconLibrary === 'lucide' ? lucide : transformIcons(content, { iconLibrary, file: targetPath, dedicatedImport: true })
        return remapRegistryImports(rendered, context, targetPath)
      },
    }
  }
  return {
    path: targetPath,
    registryType,
    ...(file.target !== undefined && { explicitTarget: true as const }),
    content: context => remapRegistryImports(content, context, targetPath),
  }
}

const typeDirectories: Record<string, [string, string]> = {
  'registry:ui': ['{{componentsDir}}', 'ui/'],
  'registry:component': ['{{componentRoot}}', 'components/'],
  'registry:block': ['{{componentRoot}}', 'components/'],
  'registry:hook': ['{{libDir}}/hooks', 'hooks/'],
  'registry:lib': ['{{libDir}}', 'lib/'],
  'registry:style': ['{{themesDir}}', 'themes/'],
  'registry:example': ['{{examplesDir}}', 'examples/'],
}

function normalizeRemoteFilePath(sourcePath: string, entryType: RegistryEntryType, fileType: unknown): string {
  const normalized = toRemotePathForMapping(sourcePath)
  let mappedPath = normalized

  if (!normalized.includes('{{')) {
    const mappings: Array<{ sourcePrefix: string; targetPrefix: string }> = [
      { sourcePrefix: 'src/lib/registry/ui/', targetPrefix: '{{componentsDir}}/' },
      { sourcePrefix: 'src/lib/registry/blocks/', targetPrefix: '{{blocksDir}}/' },
      { sourcePrefix: 'src/lib/registry/themes/', targetPrefix: '{{themesDir}}/' },
      { sourcePrefix: 'src/lib/registry/styles/', targetPrefix: '{{themesDir}}/' },
      { sourcePrefix: 'src/lib/registry/lib/', targetPrefix: '{{libDir}}/' },
      { sourcePrefix: 'src/lib/registry/hooks/', targetPrefix: '{{libDir}}/hooks/' },
      { sourcePrefix: 'src/examples/', targetPrefix: '{{examplesDir}}/' },
      { sourcePrefix: 'src/components/ui/', targetPrefix: '{{componentsDir}}/' },
      { sourcePrefix: 'src/components/blocks/', targetPrefix: '{{blocksDir}}/' },
      { sourcePrefix: 'src/styles/themes/', targetPrefix: '{{themesDir}}/' },
      { sourcePrefix: 'src/lib/', targetPrefix: '{{libDir}}/' },
    ]

    for (const mapping of mappings) {
      const suffix = findPathSuffix(normalized, mapping.sourcePrefix)
      if (suffix !== null) {
        mappedPath = `${mapping.targetPrefix}${suffix}`
        break
      }
    }

    const legacyBlockSuffix = findPathSuffix(normalized, 'blocks/')
    if (mappedPath === normalized && entryType === 'block' && legacyBlockSuffix !== null) {
      mappedPath = `{{blocksDir}}/${legacyBlockSuffix}`
    }
    if (mappedPath === normalized && typeof fileType === 'string' && Object.hasOwn(typeDirectories, fileType)) {
      sanitizeRemoteTemplatePath(normalized)
      const [destination, directory] = typeDirectories[fileType]
      const nested = findPathSuffix(normalized, directory)
      mappedPath = destination + '/' + (nested || path.posix.basename(normalized))
    }
  }

  return sanitizeRemoteTemplatePath(mappedPath)
}

async function readRemoteRegistryFile(sourcePath: string, registryUrl: string, useCache = true): Promise<string> {
  const fileUrl = resolveRemoteFileUrl(sourcePath, registryUrl)
  const cacheable = useCache && !fileUrl.startsWith('file:') && !new URL(fileUrl).search
  const cached = cacheable ? remoteRegistryFileCache.get(fileUrl) : undefined
  const now = Date.now()
  if (cached && cached.expiresAt > now) {
    return cached.content
  }

  const content = await fetchRemoteFileContentWithRetry(fileUrl)
  if (cacheable) remoteRegistryFileCache.set(fileUrl, {
    content,
    expiresAt: Date.now() + REMOTE_REGISTRY_CACHE_TTL_MS,
  })
  return content
}

function resolveRemoteFileUrl(sourcePath: string, registryUrl: string): string {
  const registry = new URL(registryUrl)
  let resolved: URL

  try {
    resolved = new URL(sourcePath)
  } catch {
    resolved = new URL(sourcePath, registry)
  }

  assertSupportedRemoteFileProtocol(resolved)
  assertRemoteFileAccessAllowed(resolved, registry, sourcePath)

  return resolved.toString()
}

async function fetchRemoteFileContentWithRetry(url: string): Promise<string> {
  let attempt = 0
  let lastError: RegistryFetchError | null = null

  while (attempt <= REMOTE_REGISTRY_RETRIES) {
    try {
      return await fetchRemoteTextOnce(url, 'text/plain,*/*;q=0.9')
    } catch (error) {
      const wrapped = toRegistryFetchError(url, error)
      lastError = wrapped

      const canRetry = wrapped.retryable && attempt < REMOTE_REGISTRY_RETRIES
      if (!canRetry) {
        throw wrapped
      }

      const delayMs = REMOTE_REGISTRY_RETRY_DELAY_MS * (attempt + 1)
      await wait(delayMs)
      attempt += 1
    }
  }

  throw new RegistryFetchError(`Failed to fetch file from ${publicRegistry(url)}`, {
    cause: lastError,
  })
}

async function fetchRemoteTextOnce(url: string, accept: string): Promise<string> {
  const parsed = new URL(url)
  if (parsed.protocol === 'file:') {
    return readFile(fileURLToPath(parsed), 'utf8')
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REMOTE_REGISTRY_TIMEOUT_MS)

  try {
    let location = parsed
    let response: Response
    for (let hop = 0; ; hop++) {
      response = await fetch(location, { headers: { accept }, signal: controller.signal, redirect: 'manual' })
      if (![301, 302, 303, 307, 308].includes(response.status)) break
      await response.body?.cancel()
      const destination = response.headers.get('location')
      if (!destination || hop >= 5) throw new RegistryFetchError('Invalid or excessive registry redirects.')
      location = new URL(destination, location)
      assertSupportedRemoteFileProtocol(location)
      assertRemoteFileAccessAllowed(location, parsed, 'redirect')
    }

    if (!response.ok) {
      throw new RegistryFetchError(`Failed to fetch registry from ${publicRegistry(url)}: HTTP ${response.status}`, {
        statusCode: response.status,
        retryable: isRetryableStatus(response.status),
      })
    }

    return await response.text()
  } catch (error) {
    throw toRegistryFetchError(url, error)
  } finally {
    clearTimeout(timeoutId)
  }
}

function normalizeRemoteEntryType(value: unknown): RegistryEntryType | null {
  if (typeof value !== 'string') {
    return null
  }

  const normalized = value.toLowerCase()
  if (
    normalized === 'ui-component' ||
    normalized === 'component' ||
    normalized === 'registry:internal' ||
    normalized === 'registry:example' ||
    normalized === 'registry:component' ||
    normalized === 'registry:item' ||
    normalized === 'registry:file' ||
    normalized === 'registry:page' ||
    normalized === 'registry:ui' ||
    normalized === 'registry:hook' ||
    normalized === 'registry:lib' ||
    normalized === 'hook' ||
    normalized === 'lib'
  ) {
    return 'ui-component'
  }
  if (normalized === 'block' || normalized === 'registry:block') {
    return 'block'
  }
  if (normalized === 'registry:base' || normalized === 'registry:font' || normalized === 'theme' || normalized === 'registry:theme' || normalized === 'style' || normalized === 'registry:style') {
    return 'theme'
  }

  return null
}

function normalizeString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map(item => normalizeString(item))
    .filter((item): item is string => item !== null)
}

function mergeStringArrays(...values: unknown[]): string[] {
  const seen = new Set<string>()
  const merged: string[] = []

  for (const value of values) {
    for (const item of normalizeStringArray(value)) {
      if (seen.has(item)) {
        continue
      }
      seen.add(item)
      merged.push(item)
    }
  }

  return merged
}

function toRegistryFetchError(url: string, error: unknown): RegistryFetchError {
  if (error instanceof RegistryFetchError) {
    return error
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return new RegistryFetchError(`Timed out fetching registry from ${publicRegistry(url)}`, {
      cause: error,
      retryable: true,
    })
  }

  if (error instanceof SyntaxError) {
    return new RegistryFetchError(`Registry response from ${publicRegistry(url)} is not valid JSON.`, {
      cause: error,
    })
  }

  if (isFileNotFoundError(error)) {
    return new RegistryFetchError(`File not found for registry source ${publicRegistry(url)}.`, {
      cause: error,
    })
  }

  if (error instanceof Error) {
    // Transport and parser errors may repeat the original signed URL.
    const detail = error.message.replace(/\b(?:file|https?):\/\/[^\s"'<>]+/gi, match => publicRegistry(match))
    return new RegistryFetchError(`Failed to fetch registry from ${publicRegistry(url)}: ${detail}`, {
      cause: error,
      retryable: isLikelyNetworkError(error),
    })
  }

  return new RegistryFetchError(`Failed to fetch registry from ${publicRegistry(url)}`, {
    cause: error,
    retryable: isLikelyNetworkError(error),
  })
}

function isRetryableStatus(statusCode: number): boolean {
  return statusCode === 408 || statusCode === 429 || statusCode >= 500
}

function isLikelyNetworkError(error: unknown): boolean {
  return error instanceof TypeError
}

function isFileNotFoundError(error: unknown): error is NodeJS.ErrnoException {
  return (
    error !== null &&
    typeof error === 'object' &&
    'code' in error &&
    (error as { code?: unknown }).code === 'ENOENT'
  )
}

function wait(delayMs: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, delayMs)
  })
}

async function mapWithConcurrency<T, TResult>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<TResult>,
): Promise<TResult[]> {
  if (items.length === 0) {
    return []
  }

  const workers = Math.max(1, Math.min(concurrency, items.length))
  const results = new Array<TResult>(items.length)
  let index = 0

  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (true) {
        const current = index
        index += 1
        if (current >= items.length) {
          return
        }
        results[current] = await mapper(items[current])
      }
    }),
  )

  return results
}

class RegistryFetchError extends Error {
  readonly retryable: boolean
  readonly statusCode: number | undefined
  readonly code: string

  constructor(
    message: string,
    options: {
      cause?: unknown
      retryable?: boolean
      statusCode?: number
    } = {},
  ) {
    super(message, {
      cause: options.cause,
    })
    this.name = 'RegistryFetchError'
    this.retryable = Boolean(options.retryable)
    this.statusCode = options.statusCode
    this.code = options.cause instanceof SyntaxError ? 'PARSE_ERROR' : 'FETCH_ERROR'
  }
}

function readPositiveIntEnv(name: string, fallback: number): number {
  const raw = process.env[name]
  if (!raw) {
    return fallback
  }

  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback
  }

  return parsed
}

function readBooleanEnv(name: string, fallback: boolean): boolean {
  const raw = process.env[name]
  if (!raw) {
    return fallback
  }

  const normalized = raw.trim().toLowerCase()
  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true
  }
  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false
  }

  return fallback
}

function toRemotePathForMapping(sourcePath: string): string {
  const normalized = sourcePath.replaceAll('\\', '/').trim()
  try {
    const parsed = new URL(normalized)
    return decodeURIComponent(parsed.pathname).replace(/^\/+/, '')
  } catch {
    return normalized
  }
}

function findPathSuffix(pathValue: string, sourcePrefix: string): string | null {
  if (pathValue.startsWith(sourcePrefix)) {
    return pathValue.slice(sourcePrefix.length)
  }

  const marker = `/${sourcePrefix}`
  const markerIndex = pathValue.indexOf(marker)
  if (markerIndex === -1) {
    return null
  }

  return pathValue.slice(markerIndex + marker.length)
}

function assertSupportedRemoteFileProtocol(url: URL): void {
  if (ALLOWED_REMOTE_PROTOCOLS.has(url.protocol)) {
    return
  }

  throw new Error(`Unsupported remote file protocol "${url.protocol}".`)
}

function assertRemoteFileAccessAllowed(url: URL, registryUrl: URL, sourcePath: string): void {
  if (url.protocol !== 'file:') {
    if (registryUrl.protocol === 'file:') {
      throw new Error(`Local file registry cannot reference non-file URL "${sourcePath}".`)
    }
    const allowCrossOriginRegistryFiles = readBooleanEnv('FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES', false)
    if (registryUrl.protocol === 'http:' || registryUrl.protocol === 'https:') {
      if (!allowCrossOriginRegistryFiles && url.origin !== registryUrl.origin) {
        throw new Error(
          `Cross-origin remote file references are not allowed by default ("${sourcePath}"). Set FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES=1 to enable.`,
        )
      }
    }
    return
  }

  if (registryUrl.protocol !== 'file:') {
    throw new Error(`Remote HTTP registries cannot reference local file URLs ("${sourcePath}").`)
  }

  const registryRootDir = fileURLToPath(new URL('./', registryUrl))
  const candidatePath = fileURLToPath(url)
  const relative = path.relative(registryRootDir, candidatePath)
  if (relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))) {
    resolvePathWithinRoot(registryRootDir, candidatePath)
    return
  }

  throw new Error(`Remote file URL resolves outside the registry root: "${sourcePath}".`)
}
