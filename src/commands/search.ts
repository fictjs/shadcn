import { searchRegistryItems } from '../../packages/registry/src/search'
import {
  builtinRegistryFonts,
  getBuiltinBlock,
  getBuiltinComponent,
  getBuiltinTheme,
  listBuiltinBlockNames,
  listBuiltinComponentNames,
  listBuiltinThemeNames,
} from '../registry'
import { builtinExamples } from '../registry/examples'
import { loadRegistryCatalog, type RegistryCatalogOptions } from '../registry/source'

export function runSearch(query: string): string {
  const normalized = query.trim().toLowerCase()
  if (normalized.length === 0) {
    return ''
  }

  const records: Array<{ kind: string; name: string; description: string }> = [
    ...listBuiltinComponentNames().map(name => ({
      kind: 'component',
      name,
      description: getBuiltinComponent(name)?.description ?? '',
    })),
    ...listBuiltinBlockNames().map(name => ({
      kind: 'block',
      name,
      description: getBuiltinBlock(name)?.description ?? '',
    })),
    ...builtinRegistryFonts.map(({ name, description }) => ({ kind: 'font', name, description })),
    ...builtinExamples(false).map(({ name, description }) => ({ kind: 'example', name, description })),
    ...listBuiltinThemeNames().map(name => ({
      kind: 'theme',
      name,
      description: getBuiltinTheme(name)?.description ?? '',
    })),
  ]

  return searchRegistryItems(records, normalized)
    .map(record => `${record.kind.padEnd(10)} ${record.name.padEnd(24)} ${record.description}`)
    .join('\n')
}

export interface RegistrySearchOptions extends RegistryCatalogOptions {
  type?: string
  json?: boolean
  limit?: number
  offset?: number
}

const validTypes = new Set(['ui', 'block', 'hook', 'lib', 'theme', 'style', 'component', 'example', 'file', 'page', 'item', 'font', 'base'])

export async function searchRegistry(query: string, options: RegistrySearchOptions = {}) {
  const limit = options.limit ?? 100
  const offset = options.offset ?? 0
  if (!Number.isSafeInteger(limit) || limit <= 0) throw new Error('Limit must be a positive integer.')
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Offset must be a non-negative integer.')
  const types = new Set(options.type?.split(',').map(type => type.trim().toLowerCase().replace(/^registry:/, '')))
  for (const type of types) {
    if (!validTypes.has(type)) throw new Error(`Unknown registry type: ${type}`)
  }
  const records = await loadRegistryCatalog(options)
  const filtered = records.flatMap(record => {
    const kind = record.kind === 'component' ? record.subtype ?? 'ui' : record.kind
    const type = record.type ?? ('registry:' + (kind === 'theme' ? 'style' : kind))
    if (types.size && !types.has(type.slice(9)) &&
        !(record.kind === 'theme' && (types.has('theme') || types.has('style')))) return []
    return [{ ...record, type }]
  })
  const matches = searchRegistryItems(filtered, query)
  return {
    pagination: { total: matches.length, offset, limit, hasMore: offset + limit < matches.length },
    items: matches.slice(offset, offset + limit),
  }
}

export async function runSearchFromRegistry(query: string, options: RegistrySearchOptions = {}): Promise<string> {
  if (!query.trim() && !options.registries?.length && !options.json && !options.type && !options.limit && !options.offset) return ''
  const result = await searchRegistry(query, options)
  if (options.json) return JSON.stringify(result, null, 2)
  return result.items
    .map(record => `${(record.type?.slice(9) ?? record.subtype ?? record.kind).padEnd(10)} ${record.name.padEnd(24)} ${record.description}`)
    .join('\n')
}
