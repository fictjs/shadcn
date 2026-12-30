import {
  getBuiltinBlock,
  getBuiltinComponent,
  getBuiltinTheme,
  listBuiltinBlockNames,
  listBuiltinComponentNames,
  listBuiltinThemeNames,
} from '../registry'
import { builtinExamples } from '../registry/examples'
import { loadRegistryCatalog } from '../registry/source'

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
    ...builtinExamples(false).map(({ name, description }) => ({ kind: 'example', name, description })),
    ...listBuiltinThemeNames().map(name => ({
      kind: 'theme',
      name,
      description: getBuiltinTheme(name)?.description ?? '',
    })),
  ]

  const matches = records.filter(record => {
    return (
      record.name.toLowerCase().includes(normalized) ||
      record.description.toLowerCase().includes(normalized)
    )
  })

  return matches
    .map(record => `${record.kind.padEnd(10)} ${record.name.padEnd(24)} ${record.description}`)
    .join('\n')
}

export interface RegistrySearchOptions {
  cwd?: string
  registry?: string
  registries?: string[]
  type?: string
  json?: boolean
  limit?: number
  offset?: number
}

const validTypes = new Set(['ui', 'block', 'hook', 'lib', 'theme', 'style', 'component', 'example'])

export async function runSearchFromRegistry(query: string, options: RegistrySearchOptions = {}): Promise<string> {
  const normalized = query.trim().toLowerCase()
  if (!normalized && !options.registries?.length && !options.json && !options.type && !options.limit && !options.offset) return ''
  const limit = options.limit ?? 100
  const offset = options.offset ?? 0
  if (!Number.isSafeInteger(limit) || limit <= 0) throw new Error('Limit must be a positive integer.')
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Offset must be a non-negative integer.')
  const types = new Set(options.type?.split(',').map(type => type.trim().replace(/^registry:/, '')))
  for (const type of types) {
    if (!validTypes.has(type)) throw new Error(`Unknown registry type: ${type}`)
  }
  const records = await loadRegistryCatalog(options)
  const matches = records.flatMap(record => {
    const type = record.kind === 'component' ? record.subtype ?? 'ui' : record.kind
    if (types.size && !types.has(type) && !types.has(record.kind) && !(type === 'theme' && types.has('style'))) return []
    if (!record.name.toLowerCase().includes(normalized) && !record.description.toLowerCase().includes(normalized)) return []
    return [{ ...record, type: 'registry:' + (type === 'theme' ? 'style' : type) }]
  })
  const items = matches.slice(offset, offset + limit)
  if (options.json) {
    return JSON.stringify({
      pagination: { total: matches.length, offset, limit, hasMore: offset + limit < matches.length },
      items,
    }, null, 2)
  }
  return items
    .map(record => `${(record.subtype ?? record.kind).padEnd(10)} ${record.name.padEnd(24)} ${record.description}`)
    .join('\n')
}
