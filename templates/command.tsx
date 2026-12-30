import { createContext, createEffect, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal, isReactive } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { createCommand, type CommandOptions, type CommandRecord } from '@fictjs/shadcn-primitives/command'
import { Dialog, DialogContent, DialogDescription, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'
import { CheckIcon, SearchIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

type Div = JSX.IntrinsicElements['div']
type Button = JSX.IntrinsicElements['button']
type Input = JSX.IntrinsicElements['input']
type CommandProps = Omit<Div, 'value'> & CommandOptions & { label?: string; vimBindings?: boolean }
type ItemProps = Omit<Button, 'onSelect' | 'value'> & {
  isDisabled?: boolean
  value?: string
  textValue?: string
  keywords?: string[]
  keepOpen?: boolean
  forceMount?: boolean
  onSelect?: (value: string, event: MouseEvent) => void
}

function createScope(props: CommandProps, id: string) {
  const model = createCommand(props)
  const open = createSignal(false)
  const listId = createSignal(id)
  let trigger: HTMLElement | undefined
  return {
    label: () => props.label ?? props['aria-label'],
    model, open: () => open(), setOpen: (value: boolean) => open(value),
    listId: () => listId(), setListId: (value: string) => listId(value),
    show(node: HTMLElement) { trigger = node; open(true) },
    restore() { if (trigger?.isConnected) trigger.focus() },
  }
}

const CommandContext = createContext<ReturnType<typeof createScope> | null>(null)
const DialogContext = createContext<((value: boolean) => void) | null>(null)
const GroupContext = createContext<string | undefined>(undefined)

function useCommand() {
  const context = useContext(CommandContext)
  if (!context) throw new Error('Command parts must be used inside Command or CommandDialog')
  return context
}

export function Command(props: CommandProps) {
  const id = useId()
  const scope = untrack(() => createScope(props, id()))
  const { class: classProp, className = classProp, value, defaultValue, query, defaultQuery, onValueChange, onQueryChange,
    label, filter, shouldFilter, loop, vimBindings = true, children, ...rest } = props
  return (
    <CommandContext.Provider value={scope}>
      <div data-slot="command" role="group" aria-label={label} data-vim={vimBindings}
        class={cn('flex min-w-0 flex-col overflow-hidden bg-popover text-popover-foreground', 'cn-command', className)} {...rest}>
        {children}
      </div>
    </CommandContext.Provider>
  )
}

type CommandDialogProps = Omit<Div, 'title'> & {
  title?: string
  description?: string
  showCloseButton?: boolean
  open?: boolean | (() => boolean)
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  modal?: boolean
}

export function CommandDialog(props: CommandDialogProps) {
  const outer = useContext(CommandContext)
  const id = useId()
  const scope = untrack(() => ({
    ...(outer ?? createScope({}, id())),
    label: () => props.title ?? props['aria-label'] ?? outer?.label(),
  }))
  const { class: classProp, className = classProp, children, title, description = 'Search for a command to run.',
    showCloseButton = false, defaultOpen, open: controlledOpen, onOpenChange, modal = true, ...rest } = props
  if (untrack(() => defaultOpen === true)) scope.setOpen(true)
  const open = () => typeof props.open === 'function' ? props.open() : props.open ?? scope.open()
  let previous: HTMLElement | null = null
  function change(next: boolean) {
    if (props.open === undefined) scope.setOpen(next)
    if (!next) scope.model.setQuery('')
    onOpenChange?.(next)
  }
  function remember() {
    previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }
  function restore(event: Event) {
    event.preventDefault()
    if (previous?.isConnected && previous !== document.body) previous.focus()
    else scope.restore()
    previous = null
  }
  return (
    <CommandContext.Provider value={scope}>
      <DialogContext.Provider value={change}>
        <Dialog open={open} onOpenChange={change} modal={modal}>
          <DialogPortal>
            <DialogContent data-slot="command-dialog" showCloseButton={showCloseButton}
              class={cn('gap-0 overflow-hidden rounded-lg p-0', 'cn-command-dialog', className)}
              onOpenAutoFocus={remember} onCloseAutoFocus={restore} {...rest}>
              <DialogTitle class="sr-only">{title ?? props['aria-label'] ?? 'Command Palette'}</DialogTitle>
              <DialogDescription class="sr-only">{description}</DialogDescription>
              <div data-slot="command" class={cn("flex min-w-0 flex-col bg-popover text-popover-foreground", 'cn-command')}>{children}</div>
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </DialogContext.Provider>
    </CommandContext.Provider>
  )
}

export function CommandTrigger(props: Button) {
  const context = useCommand()
  const { onClick, ...rest } = props
  return (
    <button type="button" aria-haspopup="dialog" aria-expanded={context.open()}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) context.show(event.currentTarget)
      }} {...rest} />
  )
}

export function CommandClose(props: Button) {
  const scope = useCommand()
  const close = useContext(DialogContext) ?? scope.setOpen
  const { onClick, ...rest } = props
  return (
    <button type="button" onClick={event => {
      onClick?.(event)
      if (!event.defaultPrevented) close(false)
    }} {...rest} />
  )
}

type InputProps = Omit<Input, 'value'> & {
  value?: string | (() => string)
  onValueChange?: (value: string) => void
}

export function CommandInput(props: InputProps) {
  const { model, listId } = useCommand()
  const { class: classProp, className = classProp, onInput, onValueChange, onKeyDown, value, ...rest } = props
  const current = () => typeof props.value === 'function' ? props.value() : props.value ?? model.query()
  createEffect(() => {
    const external = typeof props.value === 'function' ? props.value() : props.value
    if (external !== undefined) untrack(() => model.setQuery(external))
  })
  function navigate(event: KeyboardEvent, input: HTMLInputElement) {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return
    const vim = event.ctrlKey && input.closest('[data-slot=command]')?.getAttribute('data-vim') !== 'false'
    const key = vim ? ({ n: 'ArrowDown', j: 'ArrowDown', p: 'ArrowUp', k: 'ArrowUp' } as Record<string, string>)[event.key] ?? event.key : event.key
    if (key === 'Enter') {
      event.preventDefault()
      const id = model.activeId()
      if (id) input.ownerDocument.getElementById(id)?.click()
      return
    }
    const down = key === 'ArrowDown'
    if (!down && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return
    event.preventDefault()
    if (key === 'Home' || (key === 'ArrowUp' && event.metaKey)) model.move('first')
    else if (key === 'End' || (down && event.metaKey)) model.move('last')
    else model.move(down ? 1 : -1, event.altKey)
    const id = model.activeId()
    if (id) input.ownerDocument.getElementById(id)?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div data-slot="command-input-wrapper" class={cn("shrink-0 border-b p-1.5", 'cn-command-input-wrapper')}>
      <InputGroup class="cn-command-input-group border-none bg-transparent shadow-none">
        <input type="text" role="combobox" autoComplete="off" spellCheck={false}
          aria-label={props.placeholder ?? 'Search commands'} aria-autocomplete="list" aria-expanded="true"
          aria-controls={listId()} aria-activedescendant={model.activeId()}
          value={current()} data-slot="command-input"
          class={cn('flex h-9 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50', 'cn-command-input', className)}
          onKeyDown={event => { onKeyDown?.(event); navigate(event, event.currentTarget) }}
          onInput={event => {
            onInput?.(event)
            if (event.defaultPrevented) return
            const text = event.currentTarget.value
            onValueChange?.(text)
            model.setQuery(text)
          }}
          {...rest} />
        <InputGroupAddon>
          <SearchIcon class="cn-command-input-icon size-4" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function EmptyState(props: { render: () => FictNode }) {
  const scope = useCommand().model
  return !scope.hasMatches() ? props.render() : null
}

export function CommandList(props: Div & { renderEmptyState?: () => FictNode }) {
  const scope = useCommand()
  const { id, class: classProp, className = classProp, children, renderEmptyState, ...rest } = props
  untrack(() => { if (id) scope.setListId(id) })
  return (
    <div id={scope.listId()} role="listbox" aria-label={scope.label() ?? 'Commands'} data-slot="command-list"
      class={cn('flex max-h-80 flex-col overflow-y-auto p-1 [&>*]:shrink-0', 'cn-command-list', className)} {...rest}>
      {children}
      {renderEmptyState ? <EmptyState render={renderEmptyState} /> : null}
    </div>
  )
}

function textContent(node: unknown): string {
  if (isReactive(node)) return textContent(node())
  if (Array.isArray(node)) return node.map(textContent).join(' ')
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (node && typeof node === 'object' && 'props' in node) return textContent((node.props as { children?: unknown })?.children)
  return ''
}

export function CommandItem(props: ItemProps) {
  const scope = useCommand()
  const close = useContext(DialogContext)
  const group = useContext(GroupContext)
  const generated = useId()
  const { class: classProp, className = classProp, children, value, textValue, keywords, id, keepOpen, forceMount, onSelect, onClick, style, onPointerMove, disabled, isDisabled, ...rest } = props
  const model = scope.model
  const record: CommandRecord = {
    id: untrack(() => id ?? generated()),
    group,
    value: () => props.value ?? props.textValue ?? textContent(props.children).trim(),
    label: () => props.textValue ?? textContent(props.children).trim(),
    keywords: () => props.keywords ?? [],
    disabled: () => !!(props.disabled ?? props.isDisabled),
    forceMount,
  }
  const unregister = untrack(() => model.register(record))
  onDestroy(unregister)
  const active = () => model.activeId() === record.id
  return model.visible(record) ? (
    <button type="button" role="option" tabIndex={-1} id={record.id} aria-selected={active()}
      data-slot="command-item" data-value={record.value()} data-state={active() ? 'selected' : 'idle'}
      disabled={disabled ?? isDisabled} aria-disabled={record.disabled()} data-disabled={record.disabled() || undefined}
      style={typeof style === 'string' ? style : { order: model.order(record.id), ...style }}
      class={cn('group/command-item flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm outline-none data-[state=selected]:bg-accent data-[state=selected]:text-accent-foreground disabled:pointer-events-none disabled:opacity-50', 'cn-command-item', className)}
      onPointerMove={event => {
        onPointerMove?.(event)
        if (!event.defaultPrevented && event.pointerType !== 'touch' && !record.disabled()) model.select(record.value())
      }}
      onClick={event => {
        if (record.disabled()) return
        onClick?.(event)
        if (event.defaultPrevented) return
        onSelect?.(record.value(), event)
        if (event.defaultPrevented) return
        model.select(record.value())
        if (!keepOpen) close?.(false)
      }} {...rest}>
      {children}
      <CheckIcon class="cn-command-item-indicator ms-auto size-4 shrink-0 opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </button>
  ) : null
}

export function CommandGroup(props: Div & { heading?: FictNode; forceMount?: boolean }) {
  const generated = useId()
  const id = untrack(() => generated())
  const { model } = useCommand()
  const { class: classProp, className = classProp, heading, children, forceMount, ...rest } = props
  return (
    <GroupContext.Provider value={id}>
      <div role="group" data-slot="command-group" aria-labelledby={heading ? id : undefined}
        class={cn('overflow-hidden p-1 text-foreground', !forceMount && !model.hasGroup(id) && 'hidden', 'cn-command-group', className)} {...rest}>
        {heading && <div id={id} data-slot="command-group-heading" class="px-2 py-1.5 text-xs font-medium text-muted-foreground">{heading}</div>}
        <div class="flex flex-col">{children}</div>
      </div>
    </GroupContext.Provider>
  )
}

export function CommandEmpty(props: Div) {
  const { model } = useCommand()
  const { class: classProp, className = classProp, ...rest } = props
  const ready = createSignal(false)
  onMount(() => ready(true))
  return ready() && !model.hasMatches()
    ? <div role="status" data-slot="command-empty" class={cn('py-6 text-center text-sm text-muted-foreground', 'cn-command-empty', className)} {...rest} />
    : null
}

export function CommandSeparator(props: Div) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div role="separator" data-slot="command-separator" class={cn('my-1 h-px bg-border', 'cn-command-separator', className)} {...rest} />
}

export function CommandContent(props: Div) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="command-content" class={cn('overflow-hidden rounded-lg border bg-popover shadow-md', className)} {...rest} />
}

export function CommandShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot="command-shortcut" class={cn('ms-auto text-xs tracking-widest text-muted-foreground', 'cn-command-shortcut', className)} {...rest} />
}
