import fuzzysort from 'fuzzysort'

/** Rank the filtered catalog before slicing a page. Keep registry order for blank queries. */
export function searchRegistryItems<T extends { name: string; title?: string; description?: string }>(
  items: readonly T[],
  query: string,
): T[] {
  query = query.trim()
  if (!query || !items.length) return [...items]
  // Don't penalize an item for the length of its registry namespace.
  const records = items.map((item, order) => ({
    name: query.startsWith('@') ? item.name : item.name.replace(/^@[\w-]+\//, ''),
    title: item.title,
    description: item.description,
    item,
    order,
  }))
  const matches = fuzzysort.go(query, records, {
    keys: ['name', 'title', 'description'],
    threshold: -10000,
    limit: items.length,
  })
  // fuzzysort can reverse equal scores. Keep the requested registry priority.
  return Array.from(matches).sort((a, b) => b.score - a.score || a.obj.order - b.obj.order)
    .map(match => match.obj.item)
}
