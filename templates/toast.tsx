import { createContext, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Portal } from '@fictjs/radix-ui'
import {
  createToastManager, createToaster, type ToastActionRecord, type ToastDismissReason, type ToastItem,
  type ToastManager, type ToastOptions, type ToastPosition, type ToastRecord, type ToastVariant,
} from '@fictjs/shadcn-primitives/toast'
import { cn } from '@/lib/cn'

export { createToastManager, createToaster }
export type { ToastActionRecord, ToastDismissReason, ToastItem, ToastManager, ToastOptions, ToastPosition, ToastRecord, ToastVariant }

type DivProps = JSX.IntrinsicElements['div']
type ButtonProps = JSX.IntrinsicElements['button']
type Direction = 'left' | 'right' | 'up' | 'down'

export interface ToastProviderProps {
  children?: FictNode
  duration?: number
  timeout?: number
  limit?: number
  toastManager?: ToastManager
  toaster?: ToastManager
  position?: ToastPosition
  label?: string
  swipeDirection?: Direction
  swipeThreshold?: number
  closeButton?: boolean
}

// A shared browser queue supports calls outside a component. Never retain a
// server request's messages in module state. Explicit per-request queues work in SSR.
const shared = new Set<ToastProviderProps>()
const defaults = () => Array.from(shared).at(-1)
export const toast = createToaster({
  enabled: () => typeof window !== 'undefined' && !!window.document?.defaultView,
  get duration() { return defaults()?.duration ?? defaults()?.timeout },
  get limit() { return defaults()?.limit },
})

function createScope(props: ToastProviderProps) {
  const supplied = props.toastManager ?? props.toaster
  const manager = supplied ?? createToastManager(props)
  const rows = createSignal(manager.toasts())
  let detach: (() => void) | undefined
  function connect() {
    if (manager === toast) shared.add(props)
    detach = manager.subscribe(() => rows(manager.toasts()))
    rows(manager.toasts())
  }
  function dispose() {
    detach?.()
    if (!supplied) manager.dispose()
    if (manager === toast) {
      shared.delete(props)
      if (!shared.size) manager.clear()
    }
  }
  return { props, manager, rows, connect, dispose }
}

const ToastContext = createContext<ReturnType<typeof createScope> | null>(null)
const ItemContext = createContext<{
  item: () => ToastItem | undefined
  close: (reason: ToastDismissReason, event?: Event) => boolean
} | null>(null)

function useToastContext() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('Toast components must be used inside ToastProvider')
  return context
}

export function ToastProvider(props: ToastProviderProps) {
  const context = untrack(() => createScope(props))
  onMount(context.connect)
  onDestroy(context.dispose)
  return <ToastContext.Provider value={context}>{props.children}</ToastContext.Provider>
}

export function useToastManager() {
  const { manager, rows } = useToastContext()
  return {
    add: manager.add, close: manager.close, update: manager.update, promise: manager.promise,
    dismiss: manager.dismiss, toast: manager, get toasts() { return rows() },
  }
}

export function useToast() {
  const { manager, rows } = useToastContext()
  return { show: manager.show, dismiss: manager.dismiss, toast: manager, update: manager.update, toasts: rows }
}

export function ToastPortal(props: Parameters<typeof Portal.Root>[0]) {
  return <Portal.Root data-slot='toast-portal' {...props} />
}

type ViewportProps = Omit<DivProps, 'children'> & {
  children?: FictNode | ((item: ToastItem) => FictNode)
  position?: ToastPosition
  visibleToasts?: number
  label?: string
  hotkey?: string
}

const positions: Record<ToastPosition, string> = {
  'top-left': 'left-0 top-0 items-start',
  'top-center': 'left-1/2 top-0 -translate-x-1/2 items-center',
  'top-right': 'right-0 top-0 items-end',
  'bottom-left': 'bottom-0 left-0 flex-col-reverse items-start',
  'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2 flex-col-reverse items-center',
  'bottom-right': 'bottom-0 right-0 flex-col-reverse items-end',
}

export function ToastViewport(props: ViewportProps) {
  const context = useToastContext()
  const { class: classProp, className = classProp, children, visibleToasts, position: placement, label, hotkey, ref, ...rest } = props
  const items = (position: ToastPosition) => {
    const rows = context.rows().filter(row => (row.position ?? placement ?? context.props.position ?? 'bottom-right') === position)
    return visibleToasts && visibleToasts > 0 ? rows.slice(-visibleToasts) : rows
  }
  let region: HTMLDivElement | null = null
  function attach(node: HTMLDivElement | null) {
    region = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  function focus(event: KeyboardEvent) {
    if (event.defaultPrevented || event.key !== (hotkey ?? 'F8') || !region) return
    const messages = region.querySelectorAll<HTMLElement>('[data-slot="toast"]')
    if (messages.length) {
      event.preventDefault()
      messages[messages.length - 1].focus()
    }
  }
  onMount(() => {
    if (typeof window !== 'undefined') window.addEventListener('keydown', focus)
  })
  onDestroy(() => {
    if (typeof window !== 'undefined') window.removeEventListener('keydown', focus)
  })
  const list = Object.keys(positions) as ToastPosition[]
  return (
    <div role="region" aria-label={label ?? context.props.label ?? 'Notifications'} ref={attach}
      data-slot="toast-viewport" class={cn('pointer-events-none fixed inset-0 z-[100]', className)} {...rest}>
      {typeof children === 'function' ? null : children}
      {list.map(position => (
        <div key={position} data-slot="toast-position" data-position={position}
          class={cn('fixed flex max-h-screen w-full flex-col gap-2 p-4 md:max-w-[420px]', positions[position])}>
          {items(position).map(item => (
            <ToastEntry key={item.id} item={item} renderItem={typeof children === 'function' ? children : undefined} />
          ))}
        </div>
      ))}
    </div>
  )
}

function ToastEntry(props: { item: ToastItem; renderItem?: (item: ToastItem) => FictNode }) {
  const context = useToastContext()
  const row = {
    item: () => props.item,
    close: (reason: ToastDismissReason, event?: Event) => context.manager.close(props.item.id, reason, event),
  }
  return (
    <ItemContext.Provider value={row}>
      {props.renderItem ? props.renderItem(props.item) : <Toast toast={props.item} />}
    </ItemContext.Provider>
  )
}

export type ToastActionElement = ReturnType<typeof ToastAction>

function isActionRecord(action: ToastOptions['action']): action is ToastActionRecord {
  return typeof action === 'object' && action !== null && 'label' in action
}

function ToastActionSlot(props: { action: ToastOptions['action'] }) {
  const value = props.action
  return isActionRecord(value) ? <ToastAction action={value} /> : <>{value}</>
}

export interface ToastProps extends Omit<DivProps, 'title' | 'onOpenChange'> {
  toast?: ToastItem
  title?: FictNode
  description?: FictNode
  variant?: ToastVariant | 'destructive'
  action?: ToastActionRecord | ToastActionElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

const toastIconPaths = {
  success: 'm8 12 3 3 5-6',
  error: 'm9 9 6 6m0-6-6 6',
  info: 'M12 11v5m0-9v.01',
  warning: 'M12 8v5m0 3v.01',
}

function ToastIcon(props: { variant: ToastVariant }) {
  const loading = () => props.variant === 'promise' || props.variant === 'loading'
  return props.variant === 'default' ? null : (
    <span data-slot='toast-icon' aria-hidden='true' class='cn-toast-icon flex size-4 shrink-0 items-center justify-center'>
      <svg
        viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'
        class={cn('size-full', loading() && 'animate-spin')}
      >
        {loading() ? <path d='M22 12A10 10 0 1 1 12 2' /> : (
          <>
            <circle cx='12' cy='12' r='10' />
            <path d={toastIconPaths[props.variant as keyof typeof toastIconPaths]} />
          </>
        )}
      </svg>
    </span>
  )
}

export function Toast(props: ToastProps) {
  const context = useContext(ToastContext)
  const parent = useContext(ItemContext)
  const localOpen = createSignal(props.defaultOpen ?? true)
  const {
    class: classProp, className = classProp, title, description, action, open, defaultOpen, variant: supplied, toast: record,
    children, onOpenChange, onKeyDown, onPointerDown, onPointerUp, onPointerEnter, onPointerLeave,
    onFocus, onBlur, ...rest
  } = props
  const item = () => record ?? parent?.item()
  const variant = supplied === 'destructive' ? 'error' : supplied ?? item()?.variant ?? 'default'
  const heading = () => title ?? item()?.title
  const details = () => description ?? item()?.description
  const id = () => item()?.id ?? props.id
  const assertive = () => item() ? item()?.priority === 'assertive' : variant === 'error'
  const close = (reason: ToastDismissReason, event?: Event) => {
    const key = id()
    if (key && context?.manager.find(key) && !context.manager.close(key, reason, event)) return false
    if (props.open === undefined) localOpen(false)
    onOpenChange?.(false)
    return true
  }
  const scope = { item, close }
  const pause = (why: string) => { if (id()) context?.manager.pause(id()!, why) }
  const resume = (why: string) => { if (id()) context?.manager.resume(id()!, why) }
  const gesture = { id: -1, x: 0, y: 0 }
  function swipe(event: PointerEvent) {
    if (event.pointerId !== gesture.id) return
    gesture.id = -1
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    const direction = context?.props.swipeDirection ?? 'right'
    const distance = { left: -dx, right: dx, up: -dy, down: dy }[direction]
    const cross = direction === 'left' || direction === 'right' ? dy : dx
    if (distance > Math.abs(cross) && distance >= (context?.props.swipeThreshold ?? 50)) close('swipe', event)
  }
  return (open ?? localOpen()) ? (
    <ItemContext.Provider value={scope}>
      <div
        role={assertive() ? 'alert' : 'status'}
        aria-live={assertive() ? 'assertive' : 'polite'}
        aria-atomic="true"
        tabIndex={-1}
        data-slot="toast"
        data-state="open"
        data-type={item()?.type ?? variant}
        data-toast-id={id()}
        data-variant={variant}
        class={cn(
          'pointer-events-auto relative flex w-full touch-pan-y items-center gap-3 overflow-hidden border bg-popover text-popover-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring p-4 shadow-lg',
          'cn-toast rounded-lg',
          variant === 'success' && 'border-emerald-500/50',
          variant === 'info' && 'border-sky-500/50',
          variant === 'warning' && 'border-amber-500/50',
          variant === 'error' && 'border-destructive/50',
          className,
        )}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (!event.defaultPrevented && event.key === 'Escape' && close('escape-key', event)) event.preventDefault()
        }}
        onPointerDown={event => {
          onPointerDown?.(event)
          if (event.defaultPrevented || event.button !== 0 || (event.target as Element).closest('a,button')) return
          gesture.id = event.pointerId
          gesture.x = event.clientX
          gesture.y = event.clientY
          event.currentTarget.setPointerCapture?.(event.pointerId)
        }}
        onPointerUp={event => { onPointerUp?.(event); if (!event.defaultPrevented) swipe(event) }}
        onPointerEnter={event => { onPointerEnter?.(event); pause('hover') }}
        onPointerLeave={event => { onPointerLeave?.(event); resume('hover') }}
        onFocus={event => { onFocus?.(event); pause('focus') }}
        onBlur={event => { onBlur?.(event); resume('focus') }}
        {...rest}
      >
        {children ?? (
          <>
            <ToastIcon variant={variant} />
            <ToastContent>
              {heading() ? <ToastTitle>{heading()}</ToastTitle> : null}
              {details() ? <ToastDescription>{details()}</ToastDescription> : null}
            </ToastContent>
            {action || item()?.action ? <ToastActionSlot action={action ?? item()?.action} /> : null}
            {item()?.cancel ? <ToastAction action={item()?.cancel} cancel /> : null}
            {item()?.dismissible !== false && context?.props.closeButton !== false ? <ToastClose /> : null}
          </>
        )}
      </div>
    </ItemContext.Provider>
  ) : null
}

export function ToastContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="toast-content" class={cn('grid min-w-0 flex-1 gap-1 [overflow-wrap:anywhere]', className)} {...rest} />
}

export function ToastTitle(props: DivProps) {
  const row = useContext(ItemContext)
  const { class: classProp, className = classProp, children, ...rest } = props
  return <div data-slot="toast-title" class={cn('text-sm font-semibold', className)} {...rest}>{children ?? row?.item()?.title}</div>
}

export function ToastDescription(props: DivProps) {
  const row = useContext(ItemContext)
  const { class: classProp, className = classProp, children, ...rest } = props
  return <div data-slot="toast-description" class={cn('text-sm text-muted-foreground', className)} {...rest}>{children ?? row?.item()?.description}</div>
}

export function ToastAction(props: ButtonProps & { action?: ToastActionRecord; altText?: string; cancel?: boolean }) {
  const row = useContext(ItemContext)
  const context = useContext(ToastContext)
  const pending = createSignal(false)
  const { class: classProp, className = classProp, action, altText, cancel, children, onClick, ...rest } = props
  const current = () => {
    const value = action ?? (cancel ? row?.item()?.cancel : row?.item()?.action)
    return isActionRecord(value) ? value : undefined
  }
  const label = () => children ?? current()?.label
  const classes = cn('inline-flex min-h-8 shrink-0 items-center justify-center rounded-md border px-3 text-xs font-medium hover:bg-secondary disabled:opacity-50', className)
  async function run(event: MouseEvent) {
    const control = current()
    const before = row?.item()
    const source = event.detail === 0 ? 'keyboard' : 'pointer'
    if (pending() || event.defaultPrevented) return
    let result: unknown
    try {
      if (cancel && control?.onCancel) result = control.onCancel(event)
      else result = control?.onAction ? control.onAction(event, { source }) : control?.onClick?.(event)
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        pending(true)
        if (before) context?.manager.pause(before.id, 'action')
        await result
      }
      if (event.defaultPrevented || control?.dismiss === false) return
      if (before && context?.manager.find(before.id) !== before) return
      row?.close('action', event)
    } catch {
      // A rejected action remains available for retry.
    } finally {
      if (before) context?.manager.resume(before.id, 'action')
      pending(false)
    }
  }
  return label() == null ? null : current()?.href ? (
    <a data-slot="toast-action" href={current()?.href} class={classes} onClick={event => { void run(event) }}>{label()}</a>
  ) : (
    <button type="button" aria-label={altText ?? current()?.altText} aria-busy={pending()} disabled={pending()}
      data-slot="toast-action" class={classes} onClick={event => { onClick?.(event); void run(event) }} {...rest}>
      {label()}
    </button>
  )
}

export function ToastClose(props: ButtonProps) {
  const context = useContext(ItemContext)
  const { class: classProp, className = classProp, children, onClick, ...rest } = props
  return context?.item()?.dismissible === false ? null : (
    <button type="button" aria-label="Dismiss" data-slot="toast-close"
      class={cn('inline-flex min-h-7 min-w-7 shrink-0 items-center justify-center rounded-md text-foreground/70 hover:text-foreground focus-visible:ring-2', className)}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) context?.close('close-press', event) }} {...rest}>
      {children ?? <span aria-hidden="true">×</span>}
    </button>
  )
}

export function ToastRegion(props: ViewportProps & { toaster?: ToastManager; toastManager?: ToastManager }) {
  const context = useContext(ToastContext)
  const { toaster, toastManager, ...viewport } = props
  return !toaster && !toastManager && context
    ? <ToastViewport {...viewport} />
    : <ToastProvider toastManager={toastManager ?? toaster ?? toast}><ToastViewport {...viewport} /></ToastProvider>
}

export interface ToasterProps extends ToastProviderProps {
  visibleToasts?: number
  container?: Element | DocumentFragment | null
  class?: string
  className?: string
  theme?: 'light' | 'dark' | 'system'
  richColors?: boolean
  dir?: 'ltr' | 'rtl'
}

export function Toaster(props: ToasterProps) {
  const parent = useContext(ToastContext)
  const { children, class: classProp, className = classProp, dir, theme, container, richColors, visibleToasts, ...options } = props
  return (
    <ToastProvider {...options} toastManager={props.toastManager ?? props.toaster ?? parent?.manager ?? toast}>
      {children}
      <ToastPortal container={container}>
        <ToastViewport dir={dir} visibleToasts={visibleToasts} data-theme={theme ?? 'system'} data-rich-colors={richColors || undefined}
          class={cn(
            theme === 'dark' && 'dark',
            richColors && '[&_[data-type=success]]:bg-emerald-50 [&_[data-type=success]]:text-emerald-950 [&_[data-type=error]]:bg-red-50 [&_[data-type=error]]:text-red-950',
            className,
          )} />
      </ToastPortal>
    </ToastProvider>
  )
}
