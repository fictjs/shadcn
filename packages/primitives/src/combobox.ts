import { createMemo, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

type Source<T> = T | (() => T)
type Selection<T> = T | readonly T[] | null | undefined

export interface ComboboxOptions<T> {
  items?: Source<readonly T[]>
  value?: Source<Selection<T>>
  defaultValue?: Selection<T>
  onValueChange?: (value: T | T[] | null) => void
  inputValue?: Source<string>
  defaultInputValue?: string
  onInputValueChange?: (value: string) => void
  open?: Source<boolean>
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  multiple?: boolean
  disabled?: boolean
  readOnly?: boolean
  autoHighlight?: boolean
  loopFocus?: boolean
  itemToStringValue?: (value: T) => string
  itemToStringLabel?: (value: T) => string
  isItemEqualToValue?: (item: T, value: T) => boolean
  filter?: ((item: T, query: string) => boolean) | null
}

interface Option<T> {
  id: string
  value: () => T
  disabled: () => boolean
  text: () => string
}

function read<T>(value: Source<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function list<T>(value: Selection<T>): T[] {
  if (value == null || value === '') return []
  return Array.isArray(value) ? [...value] : [value as T]
}

function field(value: unknown, name: string) {
  return value && typeof value === 'object' && name in value ? (value as Record<string, unknown>)[name] : undefined
}

export function createCombobox<T = string>(props: ComboboxOptions<T>) {
  const selected = createSignal(list(props.defaultValue))
  const localOpen = createSignal(!!props.defaultOpen)
  const localText = createSignal(props.defaultInputValue ?? '')
  const editing = createSignal(props.defaultInputValue != null)
  const highlighted = createSignal<string | null>(null)
  const entries = new Map<string, Option<T>>()
  const revision = createSignal(0)
  const dirty = () => revision(untrack(revision) + 1)
  const items = () => read(props.items) ?? []
  const open = () => !props.disabled && (read(props.open) ?? localOpen())
  const query = () => read(props.inputValue) ?? localText()
  const values = () => props.value === undefined ? selected() : list(read(props.value))
  const key = (item: T) => props.itemToStringValue?.(item) ?? String(field(item, 'value') ?? field(item, 'id') ?? item)
  const label = (item: T) => props.itemToStringLabel?.(item) ?? String(field(item, 'label') ?? field(item, 'name') ?? key(item))
  const equal = (a: T, b: T) => props.isItemEqualToValue?.(a, b) ??
    (Object.is(a, b) || (key(a) !== '[object Object]' && key(a) === key(b)))
  const contains = (item: T) => values().some(value => equal(item, value))
  const inputValue = () => {
    const selection = values()
    return editing() || props.inputValue !== undefined || props.multiple || !selection.length
      ? query() : label(selection[0])
  }

  function matches(item: T, text = label(item)) {
    const term = query().trim()
    if (!term || props.filter === null) return true
    return props.filter ? props.filter(item, term) : text.toLocaleLowerCase().includes(term.toLocaleLowerCase())
  }

  function register(option: Option<T>) {
    entries.set(option.id, option)
    dirty()
    return () => {
      if (entries.get(option.id) === option) {
        entries.delete(option.id)
        dirty()
      }
    }
  }

  // All rows share this memo. Moving the highlight does not refilter the collection.
  const visible = createMemo(() => {
    revision()
    return Array.from(entries.values()).filter(option => matches(option.value(), option.text()))
  })
  const enabled = createMemo(() => visible().filter(option => !option.disabled()))
  const activeId = createMemo(() => {
    if (!open()) return undefined
    const id = highlighted()
    const options = enabled()
    return options.find(option => option.id === id)?.id ?? (props.autoHighlight ? options[0]?.id : undefined)
  })

  function setQuery(text: string, isEditing = true) {
    editing(isEditing)
    highlighted(null)
    if (text === query()) return
    if (props.inputValue === undefined) localText(text)
    props.onInputValueChange?.(text)
  }

  function setOpen(next: boolean) {
    if (!next) setQuery('', false)
    if (open() === next || (next && props.disabled)) return
    if (props.open === undefined) localOpen(next)
    props.onOpenChange?.(next)
  }

  function commit(next: T[]) {
    if (props.disabled || props.readOnly) return
    if (props.value === undefined) selected(next)
    props.onValueChange?.(props.multiple ? next : next[0] ?? null)
  }

  function removeValue(value: T) {
    commit(values().filter(item => !equal(item, value)))
  }

  function selectValue(value: T) {
    if (props.disabled || props.readOnly) return
    if (props.multiple) {
      if (contains(value)) removeValue(value)
      else commit([...values(), value])
      setQuery('')
    } else {
      commit([value])
      setOpen(false)
    }
  }

  function move(direction: -1 | 1 | 'first' | 'last') {
    const options = enabled()
    if (!options.length) return
    const index = options.findIndex(option => option.id === activeId())
    let next = direction === 'first' ? 0 : direction === 'last' ? options.length - 1
      : index === -1 ? (direction === 1 ? 0 : options.length - 1) : index + direction
    if (props.loopFocus !== false) next = (next + options.length) % options.length
    highlighted(options[Math.min(Math.max(0, next), options.length - 1)].id)
  }

  function reset() {
    if (props.value === undefined) selected(list(props.defaultValue))
    if (props.open === undefined) localOpen(!!props.defaultOpen)
    if (props.inputValue === undefined) localText(props.defaultInputValue ?? '')
    editing(props.defaultInputValue != null)
    highlighted(null)
  }

  return {
    items, open, setOpen, query, setQuery, inputValue, values, selectValue, removeValue, contains,
    register, matches, label, key, move, reset,
    activeId: () => activeId(),
    get multiple() { return !!props.multiple },
    get disabled() { return !!props.disabled },
    get readOnly() { return !!props.readOnly },
    highlight(id: string) { if (!entries.get(id)?.disabled()) highlighted(id) },
    hasMatches: () => visible().length > 0,
    clear() { commit([]); setQuery('', false) },
  }
}
