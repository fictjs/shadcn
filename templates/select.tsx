import { createContext, createEffect, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal, isReactive } from 'fict/advanced'
import { Select as SelectPrimitive } from '@fictjs/radix-ui'

import { useOverlayOwners } from '@fictjs/shadcn-primitives/overlay-branches'
import { overlayPosition, useRootDirection, type OverlayPlacement, type SideProp } from '@/components/ui/direction'
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, SelectorIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

type RootProps = Parameters<typeof SelectPrimitive.Root>[0]
type ItemData = { value: string | null; label: FictNode; textValue?: string }
export type SelectValueState<T extends ItemData = ItemData> = string[] & {
  readonly selectedItems: T[]
  readonly selectedText: string
  readonly defaultChildren: FictNode
}
type ControlProps = Pick<JSX.IntrinsicElements['button'], 'class' | 'className' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> & {
  dir?: 'ltr' | 'rtl' | (() => 'ltr' | 'rtl' | undefined)
  isDisabled?: RootProps['disabled']
  isInvalid?: boolean
}
type DisplayProps = ControlProps & { items?: readonly ItemData[]; placeholder?: FictNode | (() => FictNode) }
type KeyValue = string | null | (() => string | null | undefined)
type SelectProps = Omit<RootProps, 'value' | 'defaultValue'> & DisplayProps & {
  multiple?: false
  selectionMode?: 'single'
  itemToStringValue?: never
  value?: KeyValue
  defaultValue?: KeyValue
  onChange?: RootProps['onValueChange']
}
type ObjectProps<T extends object> = Omit<SelectProps, 'value' | 'defaultValue' | 'onValueChange' | 'onChange' | 'items' | 'itemToStringValue'> & {
  itemToStringValue: (item: T) => string
  items?: readonly T[]
  value?: T | null | (() => T | null | undefined)
  defaultValue?: T | null | (() => T | null | undefined)
  onValueChange?: (item: T | null) => void
  onChange?: (item: T | null) => void
}
type Values = readonly string[] | (() => readonly string[] | undefined)
type MultipleProps = Omit<RootProps, 'value' | 'defaultValue' | 'onValueChange'> & DisplayProps & {
  itemToStringValue?: never
  value?: Values
  defaultValue?: Values
  onValueChange?: (values: string[]) => void
  onChange?: (values: string[]) => void
} & ({ multiple: true; selectionMode?: 'multiple' } | { selectionMode: 'multiple'; multiple?: true })

function read<T>(input: T | (() => T)): T {
  return typeof input === 'function' ? (input as () => T)() : input
}

// The primitive's static scan cannot see keyed JSX maps before the portal
// mounts. Read marked accessors only, never invoke arbitrary child callbacks.
function findItem(node: unknown, value: string, objects?: ObjectSelection, depth = 0): ItemData | undefined {
  if (depth > 32 || !node) return
  if (isReactive(node)) return findItem(node(), value, objects, depth + 1)
  if (Array.isArray(node)) {
    for (const child of node) {
      const item = findItem(child, value, objects, depth + 1)
      if (item !== undefined) return item
    }
  } else if (typeof node === 'object' && 'type' in node && 'props' in node) {
    const attrs = node.props as { id?: string; value?: unknown; children?: unknown; textValue?: string; items?: readonly ItemData[] } | undefined
    if (node.type === SelectGroup && attrs?.items) {
      const entries = isReactive(attrs.items) ? attrs.items() as readonly ItemData[] : attrs.items
      return entries.find(entry => entry.value === value)
    }
    if (node.type === SelectItem || node.type === SelectPrimitive.Item) {
      const source = attrs?.value ?? attrs?.id
      const candidate = isReactive(source) ? source() : source
      if ((objects && candidate && typeof candidate === 'object' ? objects.key(candidate) : candidate) === value) {
        const children = attrs?.children
        const text = isReactive(attrs?.textValue) ? attrs.textValue() : attrs?.textValue
        return { value, textValue: typeof text === 'string' ? text : undefined,
          label: (isReactive(children) ? children() : children) as FictNode }
      }
    } else if (node.type !== SelectTrigger) {
      return findItem(attrs?.children, value, objects, depth + 1)
    }
  }
}

type ObjectSelection = {
  key: (item: object) => string
  current: () => object | null
  label: (value: string) => FictNode
  register: (option: () => string | object) => () => void
}

type SelectDisplay = {
  trigger: { current: HTMLButtonElement | null }
  control: ControlProps
  keys: () => string[]
  item: (value: string) => ItemData | undefined
  objects?: ObjectSelection
  multiple?: {
    values: () => string[]
    toggle: (value: string) => void
  }
  label: (placeholder?: FictNode) => FictNode
  empty: () => boolean
  required: () => boolean
}
const DisplayContext = createContext<SelectDisplay | null>(null)

export function Select(props: SelectProps | MultipleProps): JSX.Element
export function Select<T extends object>(props: ObjectProps<T>): JSX.Element
export function Select<T extends object>(props: SelectProps | MultipleProps | ObjectProps<T>) {
  if (props.multiple || props.selectionMode === 'multiple') return <MultipleSelect {...props} />
  if (props.itemToStringValue) return <ObjectSelect {...props} />
  return <SingleSelect {...props} />
}

// Only serialized keys enter Radix and the native form. Resolve an activated
// option while its portal is still mounted, retaining the original object for
// render callbacks, including items supplied by a child component.
function createObjectSelection<T extends object>(props: ObjectProps<T>) {
  const initial = read(props.defaultValue) ?? null
  const local = createSignal<T | null>(initial)
  const options = new Set<() => string | object>()
  function key(item: object) {
    const value = props.itemToStringValue(item as T)
    if (typeof value !== 'string' || !value) throw new Error('itemToStringValue must return a non-empty string.')
    return value
  }
  function current() {
    const controlled = read(props.value)
    return controlled === undefined ? local() : controlled
  }
  const objects: ObjectSelection = {
    key, current,
    label(value) {
      const item = props.items?.find(option => key(option) === value)
      return item && 'label' in item ? item.label as FictNode : undefined
    },
    register(option) {
      options.add(option)
      return () => { options.delete(option) }
    },
  }
  function find(value: string) {
    if (!value) return null
    for (const option of options) {
      const item = option()
      if (typeof item === 'object' && key(item) === value) return item as T
    }
    // A native form reset can select an item while the popup is closed.
    return props.items?.find(item => key(item) === value) ?? (initial && key(initial) === value ? initial : null)
  }
  function change(value: string) {
    const next = find(value)
    if (read(props.value) === undefined) local(next)
    const notify = props.onValueChange ?? props.onChange
    notify?.(next)
  }
  function value() {
    const next = read(props.value)
    return next === undefined ? undefined : next === null ? '' : key(next)
  }
  return { objects, change, value, initial: initial === null ? undefined : key(initial) }
}

function ObjectSelect<T extends object>(props: ObjectProps<T>) {
  const model = untrack(() => createObjectSelection(props))
  const { itemToStringValue, items, value, defaultValue, onValueChange, onChange, ...rest } = props
  return (
    <SingleSelect {...rest} objects={model.objects} value={model.value} defaultValue={model.initial} onValueChange={model.change} />
  )
}

function SingleSelect(props: SelectProps & { objects?: ObjectSelection }) {
  const {
    onValueChange, onChange, multiple, selectionMode, items, placeholder, objects, disabled, isDisabled,
    value, defaultValue, dir, class: classProp, className, isInvalid,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest
  } = props
  const initial = untrack(() => read(defaultValue) ?? undefined)
  const local = createSignal(initial)
  const key = () => {
    const current = read(value)
    return current === null ? '' : current
  }
  const current = () => key() ?? local()
  const item = (value: string) => items?.find(entry => entry.value === value) ?? findItem(props.children, value, objects)
  const display: SelectDisplay = {
    control: props, trigger: { current: null }, objects, item,
    keys() {
      const selected = current()
      return selected ? [selected] : []
    },
    label(placeholder) {
      const value = current()
      return value ? objects?.label(value) ?? item(value)?.label
        : placeholder ?? read(props.placeholder) ?? items?.find(item => item.value === null)?.label
    },
    empty: () => !current(),
    required: () => !!(typeof props.required === 'function' ? props.required() : props.required),
  }
  const change = (value: string) => {
    if (read(props.value) === undefined) local(value)
    const notify = onValueChange ?? onChange
    notify?.(value)
  }
  return (
    <DisplayContext.Provider value={display}>
      <SelectPrimitive.Root data-slot='select' value={key} defaultValue={initial} onValueChange={change} disabled={disabled ?? isDisabled} {...rest} />
    </DisplayContext.Provider>
  )
}

// Radix owns positioning, focus, dismissal and keyboard movement. Multiple
// selection keeps the list open and submits one native option per distinct key.
function createMultiple(props: MultipleProps) {
  const initial = [...new Set(read(props.defaultValue) ?? [])]
  const local = createSignal(initial)
  const values = () => props.value === undefined ? local() : [...new Set(read(props.value) ?? [])]
  const trigger = { current: null as HTMLButtonElement | null }
  let control: HTMLSelectElement | null = null
  function reset(event: Event) {
    if (!control || event.target !== control.form) return
    queueMicrotask(() => {
      if (event.defaultPrevented || !control) return
      if (props.value === undefined) local(initial)
    })
  }
  function bind(node: HTMLSelectElement | null) {
    control?.ownerDocument.removeEventListener('reset', reset)
    control = node
    control?.ownerDocument.addEventListener('reset', reset)
  }
  function toggle(value: string) {
    if (read(props.disabled ?? props.isDisabled)) return
    const entries = values()
    const next = entries.includes(value) ? entries.filter(item => item !== value) : [...entries, value]
    if (props.value === undefined) local(next)
    const notify = props.onValueChange ?? props.onChange
    notify?.(next)
    queueMicrotask(() => {
      if (!control) return
      control.dispatchEvent(new Event('input', { bubbles: true }))
      control.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }
  const item = (value: string) => props.items?.find(entry => entry.value === value) ?? findItem(props.children, value)
  const display: SelectDisplay = {
    control: props, trigger, item, keys: values,
    multiple: { values, toggle },
    empty: () => values().length === 0,
    required: () => !!read(props.required),
    label(placeholder) {
      const entries = values()
      if (!entries.length) return placeholder ?? read(props.placeholder) ?? props.items?.find(item => item.value === null)?.label
      return entries.flatMap((value, index) => {
        const label = item(value)?.label
        return index ? [', ', label ?? value] : [label ?? value]
      })
    },
  }
  return { display, bind, values, trigger }
}

// A browser reset restores defaultSelected after firing the reset event.
// This control contains only selected entries, including controlled values.
function markSelected(node: HTMLOptionElement | null) {
  if (node) node.defaultSelected = true
}

function MultipleSelect(props: MultipleProps) {
  const model = untrack(() => createMultiple(props))
  const {
    multiple, selectionMode, value, defaultValue, onValueChange, onChange, name, required, form, items, placeholder, children,
    disabled, isDisabled, dir, class: classProp, className, isInvalid,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest
  } = props
  onDestroy(() => model.bind(null))
  return (
    <DisplayContext.Provider value={model.display}>
      <SelectPrimitive.Root data-slot='select' disabled={disabled ?? isDisabled} {...rest}>
        {children}
      </SelectPrimitive.Root>
      <select
        class="sr-only" tabIndex={-1} aria-hidden="true" data-slot="select-native"
        multiple name={read(name)} form={read(form)} required={read(required)} disabled={read(disabled ?? isDisabled)}
        ref={model.bind}
        onInvalid={event => { event.preventDefault(); model.trigger.current?.focus() }}
      >
        {model.values().map(entry => <option key={entry} ref={markSelected} value={entry} selected>{entry}</option>)}
      </select>
    </DisplayContext.Provider>
  )
}

type TriggerProps = Parameters<typeof SelectPrimitive.Trigger>[0] & { size?: 'sm' | 'default' }

export function SelectTrigger(props: TriggerProps) {
  const display = useContext(DisplayContext)
  const direction = useRootDirection(() => display?.control.dir)
  const { dir, class: classProp, className = classProp, size = 'default', children, ref, ...rest } = props
  return (
    <SelectPrimitive.Trigger
      role='combobox'
      dir={dir ?? direction()}
      ref={node => {
        if (display) display.trigger.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
      aria-required={display?.required() || undefined}
      aria-label={display?.control['aria-label']}
      aria-labelledby={display?.control['aria-labelledby']}
      aria-describedby={display?.control['aria-describedby']}
      aria-invalid={display?.control['aria-invalid'] ?? display?.control.isInvalid}
      data-placeholder={display?.empty() ? '' : undefined}
      data-slot='select-trigger'
      data-size={size}
      class={cn(
        'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none',
        'data-[size=sm]:h-8 data-[placeholder]:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        'cn-select-trigger',
        display?.control.className ?? display?.control.class, className,
      )}
      {...rest}
    >
      {children}
      <SelectPrimitive.Icon aria-hidden='true' class='shrink-0 opacity-60'>
        <SelectorIcon class='cn-select-trigger-icon pointer-events-none size-3.5' />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

type ValueProps<T> = Omit<Parameters<typeof SelectPrimitive.Value>[0], 'placeholder' | 'children'> & {
  children?: FictNode | ((value: T) => FictNode)
  placeholder?: FictNode | (() => FictNode)
}

// Keep the key-array callback compatible with existing consumers. Resolve
// metadata lazily and never decorate the caller's array or a reactive source.
function valueState(display: SelectDisplay, placeholder: ValueProps<unknown>['placeholder']): SelectValueState {
  const keys = [...display.keys()]
  const selectedItems = () => keys.map(value => display.item(value) ?? { value, label: value })
  return Object.defineProperties(keys, {
    selectedItems: { get: selectedItems },
    selectedText: { get: () => selectedItems().map(item =>
      item.textValue ?? (typeof item.label === 'string' || typeof item.label === 'number' ? item.label : item.value),
    ).join(', ') },
    defaultChildren: { get: () => display.label(read(placeholder)) },
  }) as SelectValueState
}

export function SelectValue<T = SelectValueState>(props: ValueProps<T>) {
  const display = useContext(DisplayContext)
  const { class: classProp, className = classProp, children, placeholder, ...rest } = props
  function content() {
    if (typeof children === 'function') {
      const value = display?.objects ? display.objects.current() : display ? valueState(display, placeholder) : []
      if (value !== null) return children(value as T)
    } else if (children != null) return children
    return display?.label(read(placeholder)) ?? <SelectPrimitive.Value />
  }
  return (
    <span data-slot='select-value' class={cn('inline-flex min-w-0 items-center gap-2 truncate [&_svg]:size-4', 'cn-select-value', className)} {...rest}>
      {content()}
    </span>
  )
}

function searchText(text: string) {
  return text.trim().toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

function createFilters() {
  const filters = createSignal<(() => boolean)[]>([])
  return {
    register(matches: () => boolean) {
      filters([...untrack(filters), matches])
      onDestroy(() => filters(untrack(filters).filter(fn => fn !== matches)))
    },
    empty: () => !filters().some(matches => matches()),
  }
}

const GroupFilters = createContext<ReturnType<typeof createFilters> | null>(null)

function createViewport() {
  const search = createSignal('')
  const filters = createFilters()
  const canScrollUp = createSignal(false)
  const canScrollDown = createSignal(false)
  let viewport: HTMLDivElement | null = null
  const searchInput = { current: null as HTMLInputElement | null }

  function measure() {
    if (!viewport) return
    canScrollUp(viewport.scrollTop > 1)
    canScrollDown(viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 1)
  }

  function bind(node: HTMLDivElement | null) {
    viewport = node
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    const list = new MutationObserver(measure)
    observer.observe(node)
    list.observe(node, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] })
    node.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      list.disconnect()
      node.removeEventListener('scroll', measure)
    }
  }

  return {
    search, searchInput, canScrollUp, canScrollDown, bind,
    ...filters,
    scroll(direction: number) { viewport?.scrollBy({ top: 48 * direction }) },
    options: () => Array.from(viewport?.querySelectorAll<HTMLElement>(
      '[role="option"]:not([hidden]):not([data-disabled]):not([aria-disabled="true"])',
    ) ?? []),
  }
}

const ViewportContext = createContext<ReturnType<typeof createViewport> | null>(null)

type ContentProps = Omit<Parameters<typeof SelectPrimitive.Content>[0], 'side'> & {
  side?: SideProp
  container?: Element | DocumentFragment | null
  alignItemWithTrigger?: boolean
  placement?: OverlayPlacement
  offset?: number
  crossOffset?: number
  dir?: 'ltr' | 'rtl'
}

// Radix Select delegates to Menu, which replaces the content's dir with
// its own context value. Keep the list and Floating UI's alignment wrapper
// in sync without re-mounting the select when the locale changes.
function usePanelDirection(direction: () => 'ltr' | 'rtl') {
  const panel = createSignal<HTMLDivElement | null>(null)
  createEffect(() => {
    const node = panel()
    if (!node) return
    const dir = direction()
    node.dir = dir
    const wrapper = node.parentElement
    if (wrapper?.hasAttribute('data-radix-popper-content-wrapper')) wrapper.dir = dir
  })
  return panel
}

// The focus scope can finish after the content's reactive owner is disposed.
// Capture the callback value rather than reading a disposed props memo.
function closeFocusHandler(onCloseAutoFocus: ContentProps['onCloseAutoFocus'], display: SelectDisplay | null) {
  return (event: Event) => {
    onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    // FocusScope restores focus on a later task. A change handler or
    // keyboard user may already have moved on to a different field.
    const content = event.currentTarget as HTMLElement
    const doc = content.ownerDocument
    const active = doc.activeElement
    // When a portalled listbox disappears, its parent focus trap can
    // temporarily focus the dialog itself. Let the trigger take focus then.
    if (active && active === display?.trigger.current?.closest('[role="dialog"], [role="alertdialog"]')) return
    if (active && active !== doc.body && active !== doc.documentElement && !content.contains(active)) {
      event.preventDefault()
    }
  }
}

export function SelectPopover(props: ContentProps) {
  const owners = useOverlayOwners()
  // Select creates a portal host even while closed. A surrounding modal
  // hides existing siblings on mount, including that empty host. Create it
  // after the modal has isolated its own content from the rest of the page.
  const ready = createSignal(!owners)
  if (owners) onMount(() => {
    let active = true
    queueMicrotask(() => { if (active) ready(true) })
    return () => { active = false }
  })
  const viewport = createViewport()
  const display = useContext(DisplayContext)
  const direction = useRootDirection(() => props.dir ?? display?.control.dir)
  const panel = usePanelDirection(direction)
  const { dir, ref, side, class: classProp, className = classProp, children, container, placement, offset, crossOffset, position, alignItemWithTrigger, onOpenAutoFocus, onCloseAutoFocus, ...rest } = props
  const located = overlayPosition({ placement, offset, crossOffset }, side, direction(), 4, props, { align: 'start' })
  const layout = () => position ?? ((alignItemWithTrigger ?? (!placement && !side && offset == null && crossOffset == null)) ? 'item-aligned' : 'popper')
  return ready() ? (
    <ViewportContext.Provider value={viewport}>
      <SelectPrimitive.Portal container={container}>
        <SelectPrimitive.Content
          data-slot='select-content'
          data-overlay-owners={owners}
          aria-multiselectable={display?.multiple ? 'true' : undefined}
          class={cn(
            'relative z-50 flex max-h-[var(--radix-select-content-available-height)] min-w-[max(8rem,var(--radix-select-trigger-width))] flex-col overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md',
            'cn-select-content',
            className,
          )}
          data-align-trigger={layout() === 'item-aligned'}
          position={layout()}
          ref={node => {
            panel(node)
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          side={located.side ?? 'bottom'}
          align={located.align ?? 'start'}
          sideOffset={located.sideOffset}
          alignOffset={located.alignOffset ?? 0}
          onCloseAutoFocus={closeFocusHandler(onCloseAutoFocus, display)}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            if (event.defaultPrevented) return
            // Menu repeats its default focus on a timer. Take ownership once
            // so a fast arrow key cannot be undone by the delayed first item.
            const options = viewport.options()
            const target = viewport.searchInput.current ??
              options.find(item => item.getAttribute('aria-selected') === 'true') ?? options[0]
            if (target) {
              event.preventDefault()
              target.focus({ preventScroll: target === viewport.searchInput.current })
            }
          }}
          {...rest} {...located.adjustment}
        >
          {children}
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </ViewportContext.Provider>
  ) : null
}

function EmptyState(props: { render: () => FictNode }) {
  const scope = useContext(ViewportContext)
  return scope?.empty() ? props.render() : null
}

export function SelectList(props: Parameters<typeof SelectPrimitive.Viewport>[0] & { renderEmptyState?: () => FictNode }) {
  const viewport = useContext(ViewportContext)
  const { class: classProp, className = classProp, ref, children, renderEmptyState, ...rest } = props
  let dispose: (() => void) | undefined
  onDestroy(() => dispose?.())
  return (
    <SelectPrimitive.Viewport
      data-slot='select-list'
      class={cn('max-h-72 min-h-0 overflow-y-auto overscroll-contain p-1', className)}
      ref={node => {
        dispose?.()
        dispose = viewport?.bind(node)
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
      {...rest}
    >
      {children}
      {renderEmptyState ? <EmptyState render={renderEmptyState} /> : null}
    </SelectPrimitive.Viewport>
  )
}

export function SelectContent(props: ContentProps) {
  const { children, placement, ...rest } = props
  // Aria's shorthand content centers the list. The lower-level SelectPopover
  // aligns at the start edge. Leave the item-aligned default alone otherwise.
  const defaultPlacement = !props.side && (props.offset != null || props.crossOffset != null) ? 'bottom' : undefined
  return (
    <SelectPopover placement={placement ?? defaultPlacement} {...rest}>
      <SelectScrollUpButton />
      <SelectList>{children}</SelectList>
      <SelectScrollDownButton />
    </SelectPopover>
  )
}

export function SelectInput(props: JSX.IntrinsicElements['input']) {
  const viewport = useContext(ViewportContext)
  const { class: classProp, className = classProp, onInput, onKeyDown, ref, autoFocus = true, ...rest } = props
  onDestroy(() => viewport?.search(''))
  return (
    <div data-slot='select-input-wrapper' class='min-w-0 shrink-0'>
      <input
        type='search'
        aria-label='Search options'
        placeholder='Search…'
        data-slot='select-input'
        class={cn('h-9 w-full shrink-0 border-b bg-transparent px-3 text-sm outline-none', className)}
        ref={node => {
          if (viewport && autoFocus) viewport.searchInput.current = node
          if (node) viewport?.search(searchText(node.value))
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        onInput={event => {
          onInput?.(event)
          if (!event.defaultPrevented) viewport?.search(searchText(event.currentTarget.value))
        }}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.key === 'Escape' || event.key === 'Tab' || event.isComposing) return
          event.stopPropagation()
          const options = viewport?.options() ?? []
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            options.at(event.key === 'ArrowDown' ? 0 : -1)?.focus()
          } else if (event.key === 'Enter') {
            event.preventDefault()
            options[0]?.click()
          }
        }}
        {...rest}
      />
    </div>
  )
}

export function SelectEmpty(props: JSX.IntrinsicElements['div']) {
  const viewport = useContext(ViewportContext)
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <div data-slot='select-empty' role='status' hidden={!viewport?.empty()} class={cn('py-6 text-center text-sm', className)} {...rest}>
      {children ?? 'No results found.'}
    </div>
  )
}

type ScrollProps = Parameters<typeof SelectPrimitive.ScrollUpButton>[0]

function ScrollButton(props: ScrollProps & { direction: -1 | 1 }) {
  const viewport = useContext(ViewportContext)
  const { children, direction, onClick, class: classProp, className = classProp, ...rest } = props
  const up = direction === -1
  const Control = up ? SelectPrimitive.ScrollUpButton : SelectPrimitive.ScrollDownButton
  const canScroll = () => up ? viewport?.canScrollUp() : viewport?.canScrollDown()
  let timer: ReturnType<typeof setInterval> | undefined
  const stop = () => { clearInterval(timer); timer = undefined }
  onDestroy(stop)
  return (
    <Control
      tabIndex={-1}
      aria-label={up ? 'Scroll up' : 'Scroll down'}
      data-slot={up ? 'select-scroll-up-button' : 'select-scroll-down-button'}
      hidden={!canScroll()}
      class={cn('flex w-full shrink-0 cursor-default items-center justify-center py-1 [&[hidden]]:hidden', up ? 'cn-select-scroll-up-button' : 'cn-select-scroll-down-button', className)}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) viewport?.scroll(direction)
      }}
      onPointerEnter={() => {
        stop()
        timer = setInterval(() => canScroll() ? viewport?.scroll(direction) : stop(), 90)
      }}
      onPointerLeave={stop}
      {...rest}
    >{children ?? (up ? <ChevronUpIcon class='size-4' /> : <ChevronDownIcon class='size-4' />)}</Control>
  )
}

export function SelectScrollUpButton(props: ScrollProps) {
  return <ScrollButton direction={-1} {...props} />
}

export function SelectScrollDownButton(props: ScrollProps) {
  return <ScrollButton direction={1} {...props} />
}

type NativeGroupProps = Parameters<typeof SelectPrimitive.Group>[0]
type GroupProps<T extends ItemData> = (NativeGroupProps & { items?: never }) | (Omit<NativeGroupProps, 'children'> & {
  items: readonly T[]
  children: (item: T, index: number) => FictNode
})

export function SelectGroup<T extends ItemData = ItemData>(props: GroupProps<T>) {
  const viewport = useContext(ViewportContext)
  const group = createFilters()
  const { hidden, class: classProp, className = classProp, children, items, ...rest } = props
  function content() {
    if (typeof children !== 'function') return children
    if (isReactive(children)) return children() as FictNode
    return items?.map((item, index) => children(item, index))
  }
  return (
    <GroupFilters.Provider value={group}>
      <SelectPrimitive.Group data-slot='select-group' class={cn('cn-select-group', className)} hidden={hidden || (!!viewport?.search() && group.empty())} {...rest}>
        {content()}
      </SelectPrimitive.Group>
    </GroupFilters.Provider>
  )
}

export function SelectLabel(props: Parameters<typeof SelectPrimitive.Label>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SelectPrimitive.Label data-slot='select-label' class={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', 'cn-select-label', className)} {...rest} />
}

export function SelectSeparator(props: Parameters<typeof SelectPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SelectPrimitive.Separator data-slot='select-separator' class={cn('-mx-1 my-1 h-px bg-border', 'cn-select-separator', className)} {...rest} />
}

type ItemProps = Omit<Parameters<typeof SelectPrimitive.Item>[0], 'id' | 'value'> & {
  textValue?: string
  isDisabled?: RootProps['disabled']
} & ({ value: string | object; id?: string } | { id: string; value?: never })

export function SelectItem(props: ItemProps) {
  const viewport = useContext(ViewportContext)
  const display = useContext(DisplayContext)
  const multiple = display?.multiple
  const objects = display?.objects
  const option = () => props.value ?? props.id!
  if (objects) onDestroy(objects.register(option))
  const { class: classProp, className = classProp, children, textValue, isDisabled, disabled = isDisabled, onClick, asChild, value, ...rest } = props
  function key() {
    const item = option()
    if (typeof item === 'string') return item
    if (!objects) throw new Error('Object-valued SelectItem requires itemToStringValue on Select.')
    return objects.key(item)
  }
  const matches = () => {
    const search = viewport?.search()
    const text = textValue ?? (typeof children === 'string' ? children : '')
    return !search || searchText(text + ' ' + key()).includes(search)
  }
  const unavailable = () => !matches() || !!(typeof disabled === 'function' ? disabled() : disabled)
  const group = useContext(GroupFilters)
  viewport?.register(matches)
  group?.register(matches)
  const styles = cn(
    'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 ps-2 pe-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground',
    '[&[hidden]]:hidden data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    'cn-select-item', className,
  )
  if (multiple) {
    const selected = () => multiple.values().includes(key())
    return (
      <SelectPrimitive.Item
        value={key()}
        {...rest}
        asChild
        class={styles}
        disabled={unavailable}
        onClick={event => {
          onClick?.(event)
          if (event.defaultPrevented || unavailable()) return
          event.preventDefault()
          multiple.toggle(key())
        }}
      >
        <div data-slot="select-item" hidden={!matches()}
          data-state={selected() ? 'checked' : 'unchecked'} aria-selected={selected() ? 'true' : 'false'}>
          <span class='cn-select-item-text'>{children}</span>
          {selected() && <span data-slot="select-item-indicator" class={cn("absolute end-2", 'cn-select-item-indicator')} aria-hidden="true"><CheckIcon class='cn-select-item-indicator-icon pointer-events-none size-4' /></span>}
        </div>
      </SelectPrimitive.Item>
    )
  }
  return (
    <SelectPrimitive.Item
      value={key()}
      data-slot='select-item'
      hidden={!matches()}
      disabled={unavailable}
      class={styles}
      asChild={asChild}
      onClick={onClick}
      {...rest}
    >
      <SelectPrimitive.ItemText class='cn-select-item-text'>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator data-slot='select-item-indicator' class={cn('absolute end-2', 'cn-select-item-indicator')} aria-hidden='true'>
        <CheckIcon class='cn-select-item-indicator-icon pointer-events-none size-4' />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
