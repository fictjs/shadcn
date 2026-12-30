import { createMemo, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

type Source<T> = T | (() => T)
export interface CommandOptions {
  value?: Source<string>
  defaultValue?: string
  onValueChange?: (value: string) => void
  query?: Source<string>
  defaultQuery?: string
  onQueryChange?: (query: string) => void
  shouldFilter?: boolean
  filter?: (value: string, search: string, keywords: string[]) => number
  loop?: boolean
}

export interface CommandRecord {
  id: string
  group?: string
  value: () => string
  label: () => string
  keywords: () => string[]
  disabled: () => boolean
  forceMount?: boolean
}

function read(value?: Source<string>) {
  return typeof value === 'function' ? value() : value
}

function normalize(text: string) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
}

export function commandScore(value: string, query: string, keywords: string[] = []) {
  const term = normalize(query.trim())
  const text = normalize(value)
  if (!term || text === term) return 1
  if (text.startsWith(term)) return 0.95
  // The display label often doubles as the value. Repeating it lets
  // a subsequence span two copies of the same word (e.g. calc in Calendar).
  const combined = keywords.length
    ? [...new Set([text, ...keywords.map(normalize)])].join(' ')
    : text
  if (combined.includes(term)) return 0.8
  let cursor = 0
  for (const char of term) {
    const index = combined.indexOf(char, cursor)
    if (index === -1) return 0
    cursor = index + char.length
  }
  return 0.5 * term.length / cursor
}

/** A single search index per palette. Moving the cursor never reruns the filter. */
export function createCommand(options: CommandOptions = {}) {
  const localQuery = createSignal(options.defaultQuery ?? '')
  const localValue = createSignal(options.defaultValue ?? '')
  const records = new Map<string, CommandRecord>()
  const revision = createSignal(0)
  const invalidate = () => revision(untrack(revision) + 1)
  const query = () => read(options.query) ?? localQuery()
  const selected = () => read(options.value) ?? localValue()

  function score(record: CommandRecord) {
    const term = query().trim()
    if (!term || options.shouldFilter === false) return 1
    const keywords = record.keywords()
    if (options.filter) return options.filter(record.value(), term, keywords)
    const label = record.label()
    const value = record.value()
    return commandScore(value, term, label && label !== value ? [label, ...keywords] : keywords)
  }

  const result = createMemo(() => {
    revision()
    const groups = new Map<string, { record: CommandRecord; score: number }[]>()
    for (const record of records.values()) {
      const value = score(record)
      if (!(value > 0)) continue
      const group = record.group ?? ''
      const entries = groups.get(group) ?? []
      entries.push({ record, score: value })
      groups.set(group, entries)
    }
    const order = new Map<string, number>()
    const enabled: CommandRecord[] = []
    const byValue = new Map<string, number>()
    for (const group of groups.values()) {
      group.sort((a, b) => b.score - a.score)
      for (const { record } of group) {
        order.set(record.id, order.size)
        if (!record.disabled()) {
          const value = record.value()
          if (!byValue.has(value)) byValue.set(value, enabled.length)
          enabled.push(record)
        }
      }
    }
    return { groups, order, enabled, byValue }
  })
  const activeIndex = () => result().byValue.get(selected()) ?? 0

  function select(value: string) {
    if (value === selected()) return
    if (options.value === undefined) localValue(value)
    options.onValueChange?.(value)
  }

  function setQuery(next: string) {
    if (query() === next) return
    if (options.query === undefined) localQuery(next)
    options.onQueryChange?.(next)
    select(result().enabled[0]?.value() ?? '')
  }

  function move(direction: -1 | 1 | 'first' | 'last', byGroup = false) {
    const { enabled } = result()
    if (!enabled.length) return
    const index = activeIndex()
    let next: number
    if (direction === 'first') next = 0
    else if (direction === 'last') next = enabled.length - 1
    else {
      next = index + direction
      if (byGroup) {
        while (enabled[next] && enabled[next].group === enabled[index]?.group) next += direction
      }
      if (next < 0 || next >= enabled.length) {
        if (!options.loop) return
        next = direction === 1 ? 0 : enabled.length - 1
      }
    }
    select(enabled[next].value())
  }

  function register(item: CommandRecord) {
    records.set(item.id, item)
    invalidate()
    return () => {
      if (records.get(item.id) !== item) return
      records.delete(item.id)
      invalidate()
    }
  }

  return {
    query, setQuery, move, register, select,
    activeId: () => result().enabled[activeIndex()]?.id,
    hasMatches: () => result().order.size > 0,
    hasGroup: (group: string) => result().groups.has(group),
    order: (id: string) => result().order.get(id),
    visible: (item: CommandRecord) => !!item.forceMount || (records.has(item.id)
      ? result().order.has(item.id) : score(item) > 0),
  }
}
