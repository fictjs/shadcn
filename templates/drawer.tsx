import { createContext, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { resolveDrawerDrag, type SnapPoint } from '@fictjs/shadcn-primitives/drawer'
import { cn } from '@/lib/cn'
import {
  Sheet, SheetClose, SheetPortal, SheetOverlay, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet'

export type DrawerDirection = 'top' | 'right' | 'bottom' | 'left'
export type DrawerProps = Parameters<typeof Sheet>[0] & {
  direction?: DrawerDirection
  swipeDirection?: 'up' | 'down' | 'left' | 'right'
  showSwipeHandle?: boolean
  handleOnly?: boolean
  dismissible?: boolean
  disablePointerDismissal?: boolean
  snapPoints?: readonly SnapPoint[]
  activeSnapPoint?: SnapPoint | null | (() => SnapPoint | null)
  defaultSnapPoint?: SnapPoint
  onSnapPointChange?: (value: SnapPoint | null) => void
  setActiveSnapPoint?: (value: SnapPoint | null) => void
  snapToSequentialPoint?: boolean
  closeThreshold?: number
  onRelease?: (event: PointerEvent, open: boolean) => void
  onClose?: () => void
}

function createDrawer(props: DrawerProps) {
  const local = createSignal(!!(typeof props.defaultOpen === 'function' ? props.defaultOpen() : props.defaultOpen))
  const initial = () => props.defaultSnapPoint ?? props.snapPoints?.[0]
  const point = createSignal<SnapPoint | undefined>(initial())
  const snap = () => (typeof props.activeSnapPoint === 'function' ? props.activeSnapPoint() : props.activeSnapPoint) ?? point()
  const open = () => (typeof props.open === 'function' ? props.open() : props.open) ?? local()
  function setOpen(next: boolean) {
    if (next === open()) return
    if (props.open === undefined) local(next)
    props.onOpenChange?.(next)
    if (!next) {
      if (props.activeSnapPoint === undefined) point(initial())
      props.onClose?.()
    }
  }
  function setSnap(next: SnapPoint) {
    if (next === snap()) return
    if (props.activeSnapPoint === undefined) point(next)
    props.setActiveSnapPoint?.(next)
    props.onSnapPointChange?.(next)
  }
  function step(delta: number) {
    const stops = props.snapPoints ?? []
    const next = stops[stops.indexOf(snap() ?? '') + delta]
    if (next != null) setSnap(next)
  }
  return { open, setOpen, snap, setSnap, step, options: props }
}

const DrawerContext = createContext<ReturnType<typeof createDrawer> | null>(null)
const DrawerDirectionContext = createContext<DrawerDirection>('bottom')
const PortalContext = createContext(false)

function useDrawer() {
  const context = useContext(DrawerContext)
  if (!context) throw new Error('Drawer controls must be inside a Drawer')
  return context
}

export function Drawer(props: DrawerProps) {
  const state = untrack(() => createDrawer(props))
  const { swipeDirection, direction = swipeDirection === 'up' ? 'top' : swipeDirection === 'down' ? 'bottom' : swipeDirection ?? 'bottom' } = props
  return (
    <DrawerDirectionContext.Provider value={direction}>
      <DrawerContext.Provider value={state}>
        <PortalContext.Provider value={false}>
          <Sheet open={state.open} onOpenChange={state.setOpen} modal={props.modal}>{props.children}</Sheet>
        </PortalContext.Provider>
      </DrawerContext.Provider>
    </DrawerDirectionContext.Provider>
  )
}

export function DrawerPortal(props: Parameters<typeof SheetPortal>[0]) {
  const { children, ...rest } = props
  const state = useDrawer()
  // A closed portal under document.body would be hidden by the parent modal
  // before a nested drawer opens. Mount each portal with its own focus scope.
  return state.open() ? <SheetPortal {...rest}><PortalContext.Provider value={true}>{children}</PortalContext.Provider></SheetPortal> : null
}
export const DrawerOverlay = SheetOverlay
export const DrawerClose = SheetClose
export const DrawerDescription = SheetDescription
export const DrawerFooter = SheetFooter
export const DrawerHeader = SheetHeader
export const DrawerTitle = SheetTitle
export const DrawerTrigger = SheetTrigger

type DrawerContentProps = JSX.IntrinsicElements['div'] & {
  onInteractOutside?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
}
type SurfacePointer = Parameters<NonNullable<DrawerContentProps['onPointerDown']>>[0]
type SurfaceClick = Parameters<NonNullable<DrawerContentProps['onClickCapture']>>[0]
type Drag = { id: number; start: number; cross: number; time: number; size: number; moved: boolean }

function DrawerSurface(props: DrawerContentProps) {
  const direction = useContext(DrawerDirectionContext)
  const state = useDrawer()
  const options = state.options
  const vertical = direction === 'top' || direction === 'bottom'
  const sign = direction === 'left' || direction === 'top' ? -1 : 1
  const enabled = () => options.dismissible !== false && !options.disablePointerDismissal
  const withStops = () => !!options.snapPoints?.length
  const handle = () => options.showSwipeHandle ?? vertical
  const { class: classProp, className = classProp, style, children, onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
    onLostPointerCapture, onClickCapture, onEscapeKeyDown, onInteractOutside, ...rest } = props
  let drag: Drag | undefined
  let ignoreClick = false
  const offset = (event: PointerEvent) => vertical ? event.clientY : event.clientX
  const cross = (event: PointerEvent) => vertical ? event.clientX : event.clientY
  function dimension() {
    const point = state.snap()
    if (!withStops() || point == null) return undefined
    if (typeof point === 'number') return point <= 1 ? point * 100 + (vertical ? 'dvh' : 'dvw') : point + 'px'
    return point
  }
  function start(event: PointerEvent, node: HTMLElement) {
    ignoreClick = false
    if (!event.isPrimary || event.button !== 0 || event.defaultPrevented || !enabled() && !withStops()) return
    const target = event.target as HTMLElement
    if (target.closest('[data-slot=drawer-content]') !== node) return
    const grip = target.closest('[data-slot=drawer-swipe-handle]')
    if (!grip && (options.handleOnly || target.closest('button, a, input, textarea, select, [contenteditable], [data-vaul-no-drag], [data-drawer-no-drag]'))) return
    if (!grip) {
      for (let item = target; item && item !== node; item = item.parentElement!) {
        if (vertical ? item.scrollHeight > item.clientHeight : item.scrollWidth > item.clientWidth) return
      }
    }
    drag = { id: event.pointerId, start: offset(event), cross: cross(event), size: vertical ? node.offsetHeight : node.offsetWidth,
      time: event.timeStamp, moved: false }
    if (grip) grip.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent, node: HTMLElement) {
    if (!drag || event.pointerId !== drag.id || event.defaultPrevented) return
    const distance = sign * (offset(event) - drag.start)
    if (!drag.moved) {
      if (Math.abs(distance) < 5) return
      if (Math.abs(distance) < Math.abs(cross(event) - drag.cross)) { drag = undefined; return }
      if (!(event.target as HTMLElement).hasPointerCapture(event.pointerId)) node.setPointerCapture(event.pointerId)
      drag.moved = true
      node.setAttribute('data-dragging', '')
    }
    if (withStops()) node.style.setProperty('--drawer-drag-size', Math.max(0, drag.size - distance) + 'px')
    else {
      const amount = sign * Math.max(0, distance)
      node.style.translate = vertical ? '0 ' + amount + 'px' : amount + 'px 0'
    }
  }
  function finish(event: PointerEvent, node: HTMLElement, cancel: boolean) {
    if (!drag || event.pointerId !== drag.id) return
    const start = drag
    drag = undefined
    if (!start.moved) return
    node.removeAttribute('data-dragging')
    node.style.removeProperty('--drawer-drag-size')
    node.style.removeProperty('translate')
    ignoreClick = !cancel
    if (cancel) return
    const next = resolveDrawerDrag({
      points: options.snapPoints ?? [], current: state.snap(), side: direction, size: start.size,
      viewport: { width: window.innerWidth, height: window.innerHeight, rem: parseFloat(getComputedStyle(document.documentElement).fontSize) },
      dismissible: enabled(), sequential: options.snapToSequentialPoint, threshold: options.closeThreshold,
    }, sign * (offset(event) - start.start), event.timeStamp - start.time)
    if (next === null) state.setOpen(false)
    else if (next !== undefined) state.setSnap(next)
    options.onRelease?.(event, next !== null)
  }
  return (
    <SheetContent
      side={direction}
      showCloseButton={false}
      data-slot="drawer-content"
      data-drawer-direction={direction}
      data-snap-point={state.snap()}
      style={typeof style === 'string' ? style + ';--drawer-size:' + (dimension() ?? 'auto') : { ...style, '--drawer-size': dimension() }}
      class={cn(
        'flex flex-col overflow-hidden text-sm transition-[height,width,translate] data-[dragging]:transition-none motion-reduce:transition-none',
        direction === 'bottom' && 'rounded-t-xl',
        direction === 'top' && 'flex-col-reverse rounded-b-xl',
        direction === 'left' && 'flex-row-reverse rounded-r-xl',
        direction === 'right' && 'flex-row rounded-l-xl',
        vertical && (withStops() ? 'h-[var(--drawer-drag-size,var(--drawer-size))] max-h-dvh' : 'h-auto max-h-[80dvh]'),
        !vertical && withStops() && 'w-[var(--drawer-drag-size,var(--drawer-size))] max-w-dvw sm:max-w-dvw',
        className,
      )}
      onInteractOutside={(event: Event) => { onInteractOutside?.(event); if (!enabled()) event.preventDefault() }}
      onEscapeKeyDown={(event: KeyboardEvent) => { onEscapeKeyDown?.(event); if (options.dismissible === false) event.preventDefault() }}
      onPointerDown={(event: SurfacePointer) => { onPointerDown?.(event); start(event, event.currentTarget) }}
      onPointerMove={(event: SurfacePointer) => { onPointerMove?.(event); move(event, event.currentTarget) }}
      onPointerUp={(event: SurfacePointer) => { onPointerUp?.(event); finish(event, event.currentTarget, false) }}
      onPointerCancel={(event: SurfacePointer) => { onPointerCancel?.(event); finish(event, event.currentTarget, true) }}
      onLostPointerCapture={(event: SurfacePointer) => { onLostPointerCapture?.(event); finish(event, event.currentTarget, true) }}
      onClickCapture={(event: SurfaceClick) => {
        onClickCapture?.(event)
        if (ignoreClick && event.detail > 0) { event.preventDefault(); event.stopPropagation() }
        ignoreClick = false
      }}
      {...rest}
    >
      {handle() && <DrawerSwipeHandle />}
      <div data-slot="drawer-body" class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">{children}</div>
    </SheetContent>
  )
}

export function DrawerContent(props: DrawerContentProps) {
  const portal = useContext(PortalContext)
  return portal ? <DrawerSurface {...props} /> : <DrawerPortal><DrawerSurface {...props} /></DrawerPortal>
}

export function DrawerSwipeHandle(props: JSX.IntrinsicElements['button'] & { children?: FictNode }) {
  const direction = useContext(DrawerDirectionContext)
  const state = useDrawer()
  const vertical = direction === 'top' || direction === 'bottom'
  const { class: classProp, className = classProp, children, onKeyDown, onClick, ...rest } = props
  return (
    <button type="button" aria-label={state.options.snapPoints?.length ? 'Change drawer size' : 'Close drawer'}
      disabled={!state.options.snapPoints?.length && (state.options.dismissible === false || state.options.disablePointerDismissal)}
      data-slot="drawer-swipe-handle"
      class={cn('flex shrink-0 touch-none items-center justify-center self-center rounded-full focus-visible:ring-2',
        vertical ? 'h-8 w-28' : 'h-28 w-8', className)}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented) return
        const points = state.options.snapPoints ?? []
        if (points.length) state.setSnap(points[(points.indexOf(state.snap() ?? '') + 1) % points.length])
        else if (state.options.dismissible !== false && !state.options.disablePointerDismissal) state.setOpen(false)
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !state.options.snapPoints?.length) return
        const grow = { bottom: 'ArrowUp', top: 'ArrowDown', left: 'ArrowRight', right: 'ArrowLeft' }[direction]
        const shrink = { bottom: 'ArrowDown', top: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight' }[direction]
        if (event.key === grow || event.key === shrink) { event.preventDefault(); state.step(event.key === grow ? 1 : -1) }
      }} {...rest}>
      {children ?? <span class={cn('pointer-events-none rounded-full bg-muted-foreground/40', vertical ? 'h-1 w-24' : 'h-24 w-1')} />}
    </button>
  )
}
