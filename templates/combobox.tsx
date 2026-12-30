import { createContext, createMemo, mergeProps, onDestroy, prop, untrack, useContext, type FictNode, type JSX } from 'fict'
import { isReactive } from 'fict/advanced'
import { autoUpdate, flip, offset, shift, size, useFloating, type Placement } from '@fictjs/floating-ui-dom'
import { useId } from '@fictjs/id'
import { createCombobox, type ComboboxOptions } from '@fictjs/shadcn-primitives/combobox'

import { renderElement, type RenderProps } from '@fictjs/shadcn-primitives/render-element'
import { resolvePlacement, resolveSide, useDirection, type OverlayPlacement, type SideProp } from '@/components/ui/direction'
import { CheckIcon, ChevronDownIcon, XIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type InputProps = JSX.IntrinsicElements['input']
type ButtonProps = JSX.IntrinsicElements['button']
type ComboboxProps<T> = Omit<DivProps, 'defaultValue' | 'onChange' | 'onSelectionChange'> & ComboboxOptions<T> & {
  isDisabled?: boolean
  isInvalid?: boolean
  allowsEmptyCollection?: boolean
  selectionMode?: 'single' | 'multiple'
  selectedKey?: string | null | (() => string | null)
  defaultSelectedKey?: string | null
  onSelectionChange?: (key: string | null) => void
  name?: string
  form?: string
  required?: boolean
}

export function useComboboxAnchor() {
  return { current: null as HTMLDivElement | null }
}

function attach<T>(ref: ((value: T | null) => void) | { current: T | null } | null | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

type KeyedOption = { value: unknown; label: string }

// A closed popup has no mounted option elements. Inspect only declarative
// options and compiler-marked accessors, never call arbitrary render props.
function collection(children: unknown) {
  const entries = new Map<string, KeyedOption>()
  function visit(node: unknown, depth: number) {
    if (!node || depth > 32) return
    if (isReactive(node)) return visit(node(), depth + 1)
    if (Array.isArray(node)) {
      for (const child of node) visit(child, depth + 1)
      return
    }
    if (typeof node !== 'object' || !('type' in node) || !('props' in node) || !node.props) return
    const attrs = node.props as { id?: string; children?: unknown; textValue?: string; value?: unknown }
    if (node.type === ComboboxItem) {
      const key = isReactive(attrs.id) ? attrs.id() : attrs.id
      if (typeof key !== 'string') return
      const text = isReactive(attrs.children) ? attrs.children() : attrs.children
      const textValue = isReactive(attrs.textValue) ? attrs.textValue() : attrs.textValue
      entries.set(key, {
        value: isReactive(attrs.value) ? attrs.value() : attrs.value ?? key,
        label: typeof textValue === 'string' ? textValue : typeof text === 'string' ? text : key,
      })
    } else if (node.type !== ComboboxChips && node.type !== ComboboxTrigger) {
      visit(attrs.children, depth + 1)
    }
  }
  visit(children, 0)
  return entries
}

function createScope(props: ComboboxProps<unknown>, id: string) {
  const keyed = props.selectionMode !== undefined || props.selectedKey !== undefined ||
    props.defaultSelectedKey !== undefined || props.onSelectionChange !== undefined
  const options = createMemo(() => keyed ? collection(props.children) : undefined)
  function keyedLabel(key: unknown) {
    return options()?.get(String(key))?.label ?? String(key)
  }
  const model = createCombobox<unknown>(mergeProps(props, {
    get itemToStringLabel() { return props.itemToStringLabel ?? (keyed ? keyedLabel : undefined) },
    get value() { return props.value === undefined ? props.selectedKey : props.value },
    get defaultValue() { return props.defaultValue === undefined ? props.defaultSelectedKey : props.defaultValue },
    get multiple() { return props.multiple ?? props.selectionMode === 'multiple' },
    get disabled() { return props.disabled ?? props.isDisabled },
    onValueChange(value: unknown) {
      if (props.onValueChange) props.onValueChange(value)
      else if (!Array.isArray(value)) props.onSelectionChange?.(value == null ? null : model.key(value))
    },
  }))
  // Leave rows mounted while filtering so they can register and reappear.
  const visible = () => props.allowsEmptyCollection !== false || model.hasMatches()
  const expanded = () => model.open() && visible()
  const root = { current: null as HTMLDivElement | null }
  const input = { current: null as HTMLInputElement | null }
  const listId = id + '-options'

  function connect() {
    const node = root.current
    if (!node || typeof document === 'undefined') return
    const doc = node.ownerDocument
    function outside(event: Event) {
      if (model.open() && !node?.contains(event.target as Node)) model.setOpen(false)
    }
    function reset(event: Event) {
      const owner = props.form ? doc.getElementById(props.form) : root.current?.closest('form')
      if (owner === event.target) queueMicrotask(() => {
        if (event.defaultPrevented || !root.current) return
        model.reset()
        if (input.current) input.current.value = model.inputValue()
      })
    }
    doc.addEventListener('pointerdown', outside, true)
    doc.addEventListener('focusin', outside)
    doc.addEventListener('reset', reset, true)
    return () => {
      doc.removeEventListener('pointerdown', outside, true)
      doc.removeEventListener('focusin', outside)
      doc.removeEventListener('reset', reset, true)
    }
  }

  // A popup may contain the text field itself. Only move focus for a
  // transition initiated by the trigger or a selection inside that popup.
  function focusSearch() {
    queueMicrotask(() => {
      const field = input.current
      if (model.open() && field?.closest('[data-slot=combobox-content]')) field.focus({ preventScroll: true })
    })
  }
  function toggle() {
    model.setOpen(!model.open())
    if (model.open()) focusSearch()
  }

  function restoreTrigger() {
    const trigger = root.current?.querySelector<HTMLElement>('[data-slot=combobox-trigger]')
    if (!trigger || !input.current?.closest('[data-slot=combobox-content]')) return
    queueMicrotask(() => {
      if (trigger.isConnected && !model.open()) trigger.focus({ preventScroll: true })
    })
  }

  function keyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey || model.disabled) return
    const key = event.key
    const active = () => {
      const id = model.activeId()
      return id ? root.current?.ownerDocument.getElementById(id) : null
    }
    if (key === 'Escape' && model.open()) {
      event.preventDefault()
      event.stopPropagation()
      restoreTrigger()
      model.setOpen(false)
    } else if (key === 'Tab') {
      model.setOpen(false)
    } else if (key === 'Enter' && model.open() && active()) {
      event.preventDefault()
      active()?.click()
    } else if (key === 'Backspace' && model.multiple && !model.query() && model.values().length) {
      event.preventDefault()
      model.removeValue(model.values().at(-1))
    } else if (key === 'ArrowDown' || key === 'ArrowUp' || (model.open() && (key === 'Home' || key === 'End'))) {
      event.preventDefault()
      const opening = !model.open()
      model.setOpen(true)
      const move = () => {
        if (!root.current || !model.open()) return
        if (key === 'Home' || (opening && key === 'ArrowDown')) model.move('first')
        else if (key === 'End' || opening) model.move('last')
        else model.move(key === 'ArrowDown' ? 1 : -1)
        active()?.scrollIntoView({ block: 'nearest' })
      }
      if (opening) { focusSearch(); queueMicrotask(move) }
      else move()
    }
  }

  const selectedItem = (key: unknown) => options()?.get(String(key))?.value ?? key
  return { model, keyed, selectedItem, input, listId, root, keyDown, connect, toggle, restoreTrigger, visible, expanded,
    required: () => !!props.required, control: props }
}

const Scope = createContext<ReturnType<typeof createScope> | null>(null)
const GroupItems = createContext<(() => readonly unknown[]) | null>(null)

function useCombobox() {
  const scope = useContext(Scope)
  if (!scope) throw new Error('Combobox components must be used inside Combobox')
  return scope
}

export function Combobox<T = string>(props: ComboboxProps<T>) {
  const generated = useId()
  const scope = untrack(() => createScope(props as ComboboxProps<unknown>, generated()))
  const { model } = scope
  let disconnect: (() => void) | undefined
  function bind(node: HTMLDivElement | null) {
    disconnect?.()
    scope.root.current = node
    disconnect = scope.connect()
    attach(props.ref, node)
  }
  onDestroy(() => disconnect?.())
  const {
    class: classProp, className = classProp, children, ref, items, value, defaultValue, onValueChange, inputValue, defaultInputValue,
    onInputValueChange, open, defaultOpen, onOpenChange, multiple, disabled, readOnly, autoHighlight, loopFocus,
    itemToStringValue, itemToStringLabel, isItemEqualToValue, filter, name, form, required,
    isDisabled, isInvalid, allowsEmptyCollection, selectionMode, selectedKey, defaultSelectedKey, onSelectionChange,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest
  } = props
  return (
    <Scope.Provider value={scope}>
      <div
        data-slot='combobox'
        data-state={model.open() ? 'open' : 'closed'}
        class={cn('relative', className)}
        ref={bind}
        {...rest}
      >
        {children}
        {name ? model.values().map(item => (
          <input key={model.key(item)} type='hidden' name={name} form={form} disabled={model.disabled} value={model.key(item)} />
        )) : null}
      </div>
    </Scope.Provider>
  )
}

type ControlProps = InputProps & { chips?: boolean }

function TextControl(props: ControlProps) {
  const { model, input, keyDown, listId, required, expanded, control } = useCombobox()
  const { chips, class: classProp, className = classProp, ref, onFocus, onClick, onInput, onKeyDown, disabled, ...rest } = props
  return (
    <input
      type='text'
      role='combobox'
      aria-autocomplete='list'
      aria-label={control['aria-label']}
      aria-labelledby={control['aria-labelledby']}
      aria-describedby={control['aria-describedby']}
      aria-invalid={control['aria-invalid'] ?? control.isInvalid}
      aria-expanded={expanded()}
      aria-controls={expanded() ? listId : undefined}
      aria-activedescendant={model.activeId()}
      autoComplete='off'
      value={model.inputValue()}
      disabled={disabled || model.disabled}
      readOnly={model.readOnly}
      required={required() && !model.values().length}
      data-slot={chips ? 'combobox-chip-input' : 'input-group-control'}
      class={cn('min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50', chips && 'min-w-16 py-1', className)}
      ref={node => { input.current = node; attach(ref, node) }}
      onFocus={event => {
        onFocus?.(event)
        if (!event.defaultPrevented) model.setOpen(true)
      }}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) model.setOpen(true)
      }}
      onInput={event => {
        onInput?.(event)
        if (event.defaultPrevented) return
        model.setQuery(event.currentTarget.value)
        model.setOpen(true)
      }}
      onKeyDown={event => { onKeyDown?.(event); keyDown(event) }}
      {...rest}
    />
  )
}

export function ComboboxClear(props: ButtonProps) {
  const { model, input } = useCombobox()
  const { children, onClick, ...rest } = props
  return (
    <button
      type='button'
      data-slot='combobox-clear'
      aria-label='Clear selection'
      disabled={model.disabled || model.readOnly}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented) return
        model.clear()
        input.current?.focus()
      }}
      {...rest}
    >{children ?? <XIcon class='cn-combobox-clear-icon pointer-events-none size-4' />}</button>
  )
}

function ComboboxChevron() {
  return <ChevronDownIcon data-slot="combobox-trigger-icon" class={cn('pointer-events-none', 'cn-combobox-trigger-icon size-4')} />
}

export function ComboboxInput(props: InputProps & { showClear?: boolean; showTrigger?: boolean }) {
  const { model, input } = useCombobox()
  const { class: classProp, className = classProp, children, showClear, showTrigger = true, ...rest } = props
  return (
    <div
      data-slot='combobox-input'
      class={cn('flex h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-within:ring-1 focus-within:ring-ring', className)}
    >
      {children}
      <TextControl {...rest} />
      {showClear && (model.values().length || model.query()) ? <ComboboxClear disabled={props.disabled || model.disabled || model.readOnly} /> : null}
      {showTrigger ? (
        <button
          data-slot='input-group-button'
          class={cn('inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted', 'cn-input-group-button')}
          type='button' aria-label='Toggle options' tabIndex={-1} disabled={props.disabled || model.disabled}
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            const next = !model.open()
            if (next) input.current?.focus()
            model.setOpen(next)
          }}
        ><ComboboxChevron /></button>
      ) : null}
    </div>
  )
}

export function ComboboxChipsInput(props: InputProps) {
  return <TextControl chips {...props} />
}

type RenderItems<T> = FictNode | ((item: T, index: number) => FictNode)
type CollectionProps<T> = { children?: RenderItems<T>; items?: readonly T[] }

export function ComboboxCollection<T = string>(props: CollectionProps<T>) {
  const { model } = useCombobox()
  const group = useContext(GroupItems)
  const render = () => {
    const children = props.children
    if (typeof children !== 'function') return children
    const items = props.items ?? group?.() ?? model.items()
    return items.map((item, index) => children(item as T, index))
  }
  return <div data-slot='combobox-collection' class='contents'>{render()}</div>
}

function EmptyState(props: { render: () => FictNode }) {
  const scope = useCombobox().model
  return !scope.hasMatches() ? props.render() : null
}

export function ComboboxList<T = string>(props: Omit<DivProps, 'children'> & CollectionProps<T> & { forceMount?: boolean; renderEmptyState?: () => FictNode }) {
  const { model, listId, visible } = useCombobox()
  const { class: classProp, className = classProp, children, items, forceMount, renderEmptyState, ...rest } = props
  return model.open() || forceMount ? (
    <div
      id={listId}
      hidden={!visible()}
      role='listbox'
      aria-multiselectable={model.multiple || undefined}
      data-slot='combobox-list'
      class={cn('max-h-64 overflow-auto rounded-md bg-popover p-1 text-popover-foreground outline-none', 'cn-combobox-list', className)}
      {...rest}
    >
      {typeof children === 'function' ? <ComboboxCollection items={items}>{children}</ComboboxCollection> : children}
      {renderEmptyState ? <EmptyState render={renderEmptyState} /> : null}
    </div>
  ) : null
}

type ContentProps = DivProps & {
  forceMount?: boolean
  anchor?: ReturnType<typeof useComboboxAnchor> | HTMLElement | null
  side?: SideProp
  align?: 'start' | 'end' | 'center'
  sideOffset?: number
  alignOffset?: number
  placement?: OverlayPlacement
  offset?: number
  crossOffset?: number
  avoidCollisions?: boolean
}

function placementFor(props: ContentProps, direction: 'ltr' | 'rtl'): Placement {
  const fallback = resolvePlacement(props.placement, direction)
  const side = resolveSide(props.side, direction) ?? fallback.side ?? 'bottom'
  const centered = !props.side && (props.offset != null || props.crossOffset != null)
  const align = props.align ?? fallback.align ?? (centered ? 'center' : 'start')
  return (align === 'center' ? side : side + '-' + align) as Placement
}

export function ComboboxContent(props: ContentProps) {
  const { model, root, visible, control } = useCombobox()
  const {
    class: classProp, className = classProp, children, forceMount, anchor, side, align, sideOffset, alignOffset,
    placement, offset: distance, crossOffset, avoidCollisions, ref, ...rest
  } = props
  const inherited = useDirection()
  const direction = () => {
    const dir = props.dir ?? control.dir
    return dir === 'rtl' || dir === 'ltr' ? dir : inherited()
  }
  function panelOffset() {
    // Read distances while building the middleware. Floating UI invokes the
    // placement callback outside the reactive scope when a panel flips.
    const mainAxis = sideOffset ?? distance ?? 4
    const shift = crossOffset ?? 0
    const override = alignOffset
    const rtl = direction() === 'rtl'
    return offset(({ placement: edge }) => {
      // Aria's crossOffset is physical. Floating UI mirrors horizontal
      // offsets in RTL. An explicit alignOffset uses Floating UI coordinates.
      const mirrored = rtl && (edge.startsWith('top') || edge.startsWith('bottom'))
      return { mainAxis, crossAxis: override ?? (mirrored ? -shift : shift) }
    })
  }
  const floating = useFloating({
    placement: () => placementFor(props, direction()),
    open: () => model.open(),
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: () => [
      panelOffset(),
      ...(avoidCollisions === false ? [] : [flip({ padding: 4 }), shift({ padding: 4 })]),
      size({
        apply({ rects, elements, availableHeight, availableWidth }) {
          const { style } = elements.floating
          style.setProperty('--anchor-width', rects.reference.width + 'px')
          style.setProperty('--available-height', Math.max(0, availableHeight) + 'px')
          style.setProperty('--available-width', Math.max(0, availableWidth) + 'px')
        },
      }),
    ],
  })
  function bind(node: HTMLDivElement | null) {
    attach(ref, node)
    if (typeof window === 'undefined') return
    const target = anchor && 'current' in anchor ? anchor.current : anchor
    floating.refs.setReference(node ? target ?? root.current ?? node.closest('[data-slot="combobox"]') : null)
    floating.refs.setFloating(node)
  }
  return model.open() || forceMount ? (
    <div
      data-slot='combobox-content'
      dir={placement || crossOffset != null || distance != null ? direction() : undefined}
      hidden={!visible()}
      data-empty={model.hasMatches() ? undefined : ''}
      data-side={floating.placement().split('-')[0]}
      data-align={floating.placement().split('-')[1] ?? 'center'}
      data-chips={!!anchor}
      ref={bind}
      class={cn(
        'group/combobox-content absolute z-50 max-h-[var(--available-height)] w-[var(--anchor-width,100%)] max-w-[var(--available-width)] overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md',
        'cn-combobox-content',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  ) : null
}

export function ComboboxEmpty(props: DivProps) {
  const { model } = useCombobox()
  const { class: classProp, className = classProp, ...rest } = props
  return model.hasMatches() ? null : <div role='status' data-slot='combobox-empty' class={cn('px-2 py-6 text-center text-sm text-muted-foreground', 'cn-combobox-empty', className)} {...rest} />
}

export function ComboboxGroup<T = string>(props: DivProps & { items?: readonly T[] }) {
  const { model } = useCombobox()
  const { class: classProp, className = classProp, items, ...rest } = props
  const source = () => items ?? model.items()
  return (
    <GroupItems.Provider value={source}>
      <div role='group' data-slot='combobox-group' hidden={items && !items.some(item => model.matches(item))} class={cn('py-1', className)} {...rest} />
    </GroupItems.Provider>
  )
}

export function ComboboxLabel(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='combobox-label' class={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', 'cn-combobox-label', className)} {...rest} />
}

export function ComboboxSeparator(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div role='separator' data-slot='combobox-separator' class={cn('-mx-1 my-1 h-px bg-border', 'cn-combobox-separator', className)} {...rest} />
}

export function ComboboxChips(props: DivProps) {
  const { model, input } = useCombobox()
  const { class: classProp, className = classProp, onClick, ...rest } = props
  return (
    <div
      data-slot='combobox-chips'
      class={cn('flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border px-2 py-1 focus-within:ring-1 focus-within:ring-ring', 'cn-combobox-chips', className)}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented || (event.target as Element).closest('button')) return
        input.current?.focus()
        model.setOpen(true)
      }}
      {...rest}
    />
  )
}

export function ComboboxChipList<T = string>(props: Omit<DivProps, 'children'> & { children?: RenderItems<T> }) {
  const { model, selectedItem } = useCombobox()
  const { children, class: classProp, className = classProp, ...rest } = props
  const render = () => {
    if (typeof children === 'function') return model.values().map((item, index) => children(selectedItem(item) as T, index))
    return children ?? model.values().map(item => (
      <ComboboxChip key={model.key(item)} value={item}>{model.label(item)}</ComboboxChip>
    ))
  }
  return <div role='list' data-slot='combobox-chip-list' class={cn('contents', className)} {...rest}>{render()}</div>
}

type ChipProps<T> = Omit<JSX.IntrinsicElements['span'], 'value'> & { showRemove?: boolean; disabled?: boolean } & (
  | { value: T }
  | { value?: undefined; children: string }
  | { value?: undefined; id: string }
)

export function ComboboxChip<T = string>(props: ChipProps<T>) {
  const { model, input, keyed } = useCombobox()
  const { class: classProp, className = classProp, children, id, value = keyed && id !== undefined ? id : children, showRemove = true, disabled, ...rest } = props
  return (
    <span role='listitem' id={keyed ? undefined : id} data-slot='combobox-chip' class={cn('inline-flex items-center gap-1 rounded-sm bg-muted px-2 py-0.5 text-sm', 'cn-combobox-chip', className)} {...rest}>
      {children ?? model.label(value)}
      {showRemove ? (
        <button
          type='button'
          aria-label={'Remove ' + model.label(value)}
          data-slot='combobox-chip-remove'
          class='cn-combobox-chip-remove'
          disabled={disabled || model.disabled || model.readOnly}
          onClick={() => { model.removeValue(value); input.current?.focus() }}
        ><XIcon class='size-3.5' /></button>
      ) : null}
    </span>
  )
}

type ValueProps<T> = Omit<JSX.IntrinsicElements['span'], 'children'> & {
  children?: FictNode | ((values: T[]) => FictNode)
  placeholder?: FictNode
}

export function ComboboxValue<T = string>(props: ValueProps<T>) {
  const { model } = useCombobox()
  const { children, placeholder, ...rest } = props
  return (
    <span data-slot='combobox-value' {...rest}>
      {typeof children === 'function' ? children(model.values() as T[]) : model.values().length ? model.values().map(model.label).join(', ') : children ?? placeholder}
    </span>
  )
}

type TriggerState = { open: boolean; disabled: boolean }
type TriggerProps = ButtonProps & RenderProps<'button', TriggerState>

export function ComboboxTrigger(props: TriggerProps) {
  const { model, listId, keyDown, toggle, expanded, control } = useCombobox()
  const { class: classProp, className = classProp, children, onClick, onKeyDown, disabled, ...rest } = props
  const unavailable = () => !!disabled || model.disabled
  const click: NonNullable<ButtonProps['onClick']> = event => {
    onClick?.(event)
    if (!event.defaultPrevented && !unavailable()) toggle()
  }
  const handleKey: NonNullable<ButtonProps['onKeyDown']> = event => {
    onKeyDown?.(event)
    if (!unavailable()) keyDown(event)
  }
  return renderElement('button', {
    type: 'button',
    role: 'combobox',
    'aria-haspopup': 'listbox',
    'aria-label': prop(() => control['aria-label']),
    'aria-labelledby': prop(() => control['aria-labelledby']),
    'aria-describedby': prop(() => control['aria-describedby']),
    'aria-invalid': prop(() => control['aria-invalid'] ?? control.isInvalid),
    'aria-expanded': prop(() => String(expanded())),
    'aria-controls': prop(() => expanded() ? listId : undefined),
    'aria-activedescendant': prop(model.activeId),
    'data-slot': 'combobox-trigger',
    disabled: prop(unavailable),
    class: cn('flex h-9 w-full items-center justify-between rounded-md border px-3 text-sm', 'cn-combobox-trigger', className),
    onClick: click,
    onKeyDown: handleKey,
    ...rest,
    children: <>{children}<ComboboxChevron /></>,
  }, {
    get open() { return model.open() },
    get disabled() { return unavailable() },
  })
}

type ItemProps<T> = Omit<ButtonProps, 'value' | 'id'> & { textValue?: string; isDisabled?: boolean } &
  ({ value: T; id?: string } | { id: string; value?: never })

export function ComboboxItem<T = string>(props: ItemProps<T>) {
  const { model, restoreTrigger, keyed } = useCombobox()
  const generated = useId()
  const { id, class: classProp, className = classProp, children, value: entry, isDisabled, disabled = isDisabled,
    textValue, onClick, onMouseDown, onPointerMove, ...rest } = props
  const optionId = untrack(() => !keyed && props.value !== undefined && id ? id : generated())
  const value = id !== undefined && (keyed || entry === undefined) ? id : entry
  const text = () => textValue ?? (typeof children === 'string' ? children : model.label(value))
  const unregister = untrack(() => model.register({
    id: optionId, value: () => value, text, disabled: () => !!disabled,
  }))
  onDestroy(unregister)
  return model.matches(value, text()) ? (
    <button
      type='button'
      id={optionId}
      role='option'
      tabIndex={-1}
      aria-selected={model.contains(value)}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      data-slot='combobox-item'
      data-state={model.contains(value) ? 'selected' : 'idle'}
      data-highlighted={model.activeId() === optionId ? 'true' : undefined}
      class={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm ps-2 pe-8 py-1.5 text-start text-sm outline-none',
        'hover:bg-accent hover:text-accent-foreground data-[highlighted]:bg-accent disabled:pointer-events-none disabled:opacity-50',
        'cn-combobox-item',
        className,
      )}
      onPointerMove={event => {
        onPointerMove?.(event)
        if (!event.defaultPrevented && !disabled) model.highlight(optionId)
      }}
      onMouseDown={event => { onMouseDown?.(event); if (!event.defaultPrevented) event.preventDefault() }}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented || disabled) return
        if (!model.multiple) restoreTrigger()
        model.selectValue(value)
      }}
      {...rest}
    >
      <span class='cn-combobox-item-text'>{children ?? model.label(value)}</span>
      {model.contains(value) ? (
        <span data-slot='combobox-item-indicator' class={cn('pointer-events-none absolute end-2 flex size-4 items-center justify-center', 'cn-combobox-item-indicator')} aria-hidden='true'>
          <CheckIcon class='size-4' />
        </span>
      ) : null}
    </button>
  ) : null
}
