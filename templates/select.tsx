import { createContext, onDestroy, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal, isReactive } from 'fict/advanced'
import { Select as SelectPrimitive } from '@fictjs/radix-ui'

import { resolveSide, useDirection, type SideProp } from '@/components/ui/direction'
import { cn } from '@/lib/cn'

type SelectProps = Parameters<typeof SelectPrimitive.Root>[0]

// The primitive's static scan cannot see keyed JSX maps before the portal
// mounts. Read marked accessors only, never invoke arbitrary child callbacks.
function itemLabel(node: unknown, value: string, depth = 0): FictNode | undefined {
  if (depth > 32 || !node) return
  if (isReactive(node)) return itemLabel(node(), value, depth + 1)
  if (Array.isArray(node)) {
    for (const child of node) {
      const label = itemLabel(child, value, depth + 1)
      if (label !== undefined) return label
    }
  } else if (typeof node === 'object' && 'type' in node && 'props' in node) {
    const attrs = node.props as { value?: unknown; children?: unknown; textValue?: string } | undefined
    if (node.type === SelectItem || node.type === SelectPrimitive.Item) {
      const candidate = attrs?.value
      if ((isReactive(candidate) ? candidate() : candidate) === value) {
        const children = attrs?.children
        return (isReactive(children) ? children() : children) as FictNode
      }
    } else if (node.type !== SelectTrigger) {
      return itemLabel(attrs?.children, value, depth + 1)
    }
  }
}

type SelectDisplay = {
  label: (placeholder?: FictNode) => FictNode
  empty: () => boolean
  required: () => boolean
}
const DisplayContext = createContext<SelectDisplay | null>(null)

export function Select(props: SelectProps) {
  const { onValueChange, ...rest } = props
  const initial = untrack(() => typeof props.defaultValue === 'function' ? props.defaultValue() : props.defaultValue)
  const local = createSignal(initial)
  const current = () => (typeof props.value === 'function' ? props.value() : props.value) ?? local()
  const display: SelectDisplay = {
    label(placeholder) {
      const value = current()
      return value ? itemLabel(props.children, value) : placeholder
    },
    empty: () => !current(),
    required: () => !!(typeof props.required === 'function' ? props.required() : props.required),
  }
  const change = (value: string) => {
    if (props.value === undefined) local(value)
    onValueChange?.(value)
  }
  return (
    <DisplayContext.Provider value={display}>
      <SelectPrimitive.Root onValueChange={change} {...rest} />
    </DisplayContext.Provider>
  )
}

type TriggerProps = Parameters<typeof SelectPrimitive.Trigger>[0] & { size?: 'sm' | 'default' }

export function SelectTrigger(props: TriggerProps) {
  const display = useContext(DisplayContext)
  const { class: classProp, className = classProp, size = 'default', children, ...rest } = props
  return (
    <SelectPrimitive.Trigger
      role='combobox'
      aria-required={display?.required() || undefined}
      data-placeholder={display?.empty() ? '' : undefined}
      data-slot='select-trigger'
      data-size={size}
      class={cn(
        'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none',
        'data-[size=sm]:h-8 data-[placeholder]:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...rest}
    >
      {children}
      <SelectPrimitive.Icon aria-hidden='true' class='shrink-0 opacity-60'>
        <svg width='14' height='14' viewBox='0 0 16 16' fill='none' stroke='currentColor' stroke-width='1.5'><path d='m3 6 5 5 5-5' /></svg>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

type ValueProps = Omit<Parameters<typeof SelectPrimitive.Value>[0], 'placeholder'> & {
  placeholder?: FictNode | (() => FictNode)
}

export function SelectValue(props: ValueProps) {
  const display = useContext(DisplayContext)
  const { class: classProp, className = classProp, children, placeholder, ...rest } = props
  return (
    <span data-slot='select-value' class={cn('inline-flex min-w-0 items-center gap-2 truncate [&_svg]:size-4', className)} {...rest}>
      {children ?? display?.label(typeof placeholder === 'function' ? placeholder() : placeholder) ?? <SelectPrimitive.Value />}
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
  placement?: 'bottom' | 'bottom start' | 'bottom end' | 'top' | 'top start' | 'top end'
  offset?: number
  crossOffset?: number
  dir?: 'ltr' | 'rtl'
}

export function SelectPopover(props: ContentProps) {
  const viewport = createViewport()
  const direction = useDirection()
  const { side, class: classProp, className = classProp, children, container, placement, offset, crossOffset, position, alignItemWithTrigger, onOpenAutoFocus, ...rest } = props
  const layout = () => position ?? ((alignItemWithTrigger ?? (!placement && !side)) ? 'item-aligned' : 'popper')
  return (
    <ViewportContext.Provider value={viewport}>
      <SelectPrimitive.Portal container={container}>
        <SelectPrimitive.Content
          data-slot='select-content'
          class={cn(
            'relative z-50 flex max-h-[var(--radix-select-content-available-height)] min-w-[max(8rem,var(--radix-select-trigger-width))] flex-col overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md',
            className,
          )}
          data-align-trigger={layout() === 'item-aligned'}
          position={layout()}
          side={resolveSide(side, props.dir ?? direction()) ?? (placement?.startsWith('top') ? 'top' : 'bottom')}
          align={placement === 'top' || placement === 'bottom' ? 'center' : placement?.endsWith('end') ? 'end' : 'start'}
          sideOffset={offset ?? 4}
          alignOffset={crossOffset ?? 0}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            if (!event.defaultPrevented && viewport.searchInput.current) {
              event.preventDefault()
              viewport.searchInput.current.focus({ preventScroll: true })
            }
          }}
          {...rest}
        >
          {children}
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </ViewportContext.Provider>
  )
}

export function SelectList(props: Parameters<typeof SelectPrimitive.Viewport>[0]) {
  const viewport = useContext(ViewportContext)
  const { class: classProp, className = classProp, ref, ...rest } = props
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
    />
  )
}

export function SelectContent(props: ContentProps) {
  const { children, ...rest } = props
  return (
    <SelectPopover {...rest}>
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
      class={cn('flex w-full shrink-0 cursor-default items-center justify-center py-1 [&[hidden]]:hidden', className)}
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
    >{children ?? (up ? '⌃' : '⌄')}</Control>
  )
}

export function SelectScrollUpButton(props: ScrollProps) {
  return <ScrollButton direction={-1} {...props} />
}

export function SelectScrollDownButton(props: ScrollProps) {
  return <ScrollButton direction={1} {...props} />
}

export function SelectGroup(props: Parameters<typeof SelectPrimitive.Group>[0]) {
  const viewport = useContext(ViewportContext)
  const group = createFilters()
  const { hidden, ...rest } = props
  return (
    <GroupFilters.Provider value={group}>
      <SelectPrimitive.Group data-slot='select-group' hidden={hidden || (!!viewport?.search() && group.empty())} {...rest} />
    </GroupFilters.Provider>
  )
}

export function SelectLabel(props: Parameters<typeof SelectPrimitive.Label>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SelectPrimitive.Label data-slot='select-label' class={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)} {...rest} />
}

export function SelectSeparator(props: Parameters<typeof SelectPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SelectPrimitive.Separator data-slot='select-separator' class={cn('-mx-1 my-1 h-px bg-border', className)} {...rest} />
}

type ItemProps = Parameters<typeof SelectPrimitive.Item>[0] & { textValue?: string }

export function SelectItem(props: ItemProps) {
  const viewport = useContext(ViewportContext)
  const { class: classProp, className = classProp, children, textValue, disabled, ...rest } = props
  const matches = () => {
    const search = viewport?.search()
    const text = textValue ?? (typeof children === 'string' ? children : '')
    return !search || searchText(text + ' ' + props.value).includes(search)
  }
  const unavailable = () => !matches() || !!(typeof disabled === 'function' ? disabled() : disabled)
  const group = useContext(GroupFilters)
  viewport?.register(matches)
  group?.register(matches)
  return (
    <SelectPrimitive.Item
      data-slot='select-item'
      hidden={!matches()}
      disabled={unavailable}
      class={cn(
        'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 ps-2 pe-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground',
        '[&[hidden]]:hidden data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...rest}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator class='absolute end-2' aria-hidden='true'>✓</SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
