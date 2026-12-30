import { createContext, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { resolveDrawerDrag, type SnapPoint } from '@fictjs/shadcn-primitives/drawer'
import { cn } from '@/lib/cn'
import {
  Sheet, SheetClose, SheetPortal, SheetOverlay, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet'

export type DrawerDirection = 'top' | 'right' | 'bottom' | 'left'
export type DrawerProps = Pick<Parameters<typeof Sheet>[0], 'open' | 'defaultOpen' | 'onOpenChange' | 'children' | 'modal'> & {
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
  // Keep the context stable while responsive drawers move between edges.
  // Changing the Provider value would remount the form and discard unsaved input.
  function direction(): DrawerDirection {
    const swipe = props.swipeDirection
    return props.direction ?? (swipe === 'up' ? 'top' : swipe === 'down' ? 'bottom' : swipe ?? 'bottom')
  }
  return { open, setOpen, snap, setSnap, step, direction, options: props }
}

const DrawerContext = createContext<ReturnType<typeof createDrawer> | null>(null)
const PortalContext = createContext(false)

function useDrawer() {
  const context = useContext(DrawerContext)
  if (!context) throw new Error('Drawer controls must be inside a Drawer')
  return context
}

export function Drawer(props: DrawerProps) {
  const state = untrack(() => createDrawer(props))
  return (
    <DrawerContext.Provider value={state}>
      <PortalContext.Provider value={false}>
        <Sheet data-slot="drawer" open={state.open} onOpenChange={state.setOpen} modal={props.modal}>{props.children}</Sheet>
      </PortalContext.Provider>
    </DrawerContext.Provider>
  )
}

export function DrawerPortal(props: Parameters<typeof SheetPortal>[0]) {
  const { children, ...rest } = props
  const state = useDrawer()
  // A closed portal under document.body would be hidden by the parent modal
  // before a nested drawer opens. Mount each portal with its own focus scope.
  return state.open() ? <SheetPortal data-slot="drawer-portal" {...rest}><PortalContext.Provider value={true}>{children}</PortalContext.Provider></SheetPortal> : null
}
export function DrawerOverlay(props: Parameters<typeof SheetOverlay>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SheetOverlay data-slot='drawer-overlay' class={cn('cn-drawer-overlay', className)} {...rest} />
}
export function DrawerClose(props: Parameters<typeof SheetClose>[0]) {
  return <SheetClose data-slot='drawer-close' {...props} />
}
export function DrawerDescription(props: Parameters<typeof SheetDescription>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SheetDescription data-slot='drawer-description' class={cn('cn-drawer-description', className)} {...rest} />
}
export function DrawerFooter(props: Parameters<typeof SheetFooter>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SheetFooter data-slot='drawer-footer' class={cn('cn-drawer-footer-base', className)} {...rest} />
}
export function DrawerHeader(props: Parameters<typeof SheetHeader>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SheetHeader data-slot='drawer-header' class={cn('cn-drawer-header-base', className)} {...rest} />
}
export function DrawerTitle(props: Parameters<typeof SheetTitle>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <SheetTitle data-slot='drawer-title' class={cn('cn-drawer-title', className)} {...rest} />
}
export function DrawerTrigger(props: Parameters<typeof SheetTrigger>[0]) {
  return <SheetTrigger data-slot='drawer-trigger' {...props} />
}

type DrawerContentProps = JSX.IntrinsicElements['div'] & Pick<
  Parameters<typeof SheetContent>[0], 'onOpenAutoFocus' | 'onCloseAutoFocus'
> & {
  onInteractOutside?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
}
type SurfacePointer = Parameters<NonNullable<DrawerContentProps['onPointerDown']>>[0]
type SurfaceClick = Parameters<NonNullable<DrawerContentProps['onClickCapture']>>[0]
type Drag = { id: number; side: DrawerDirection; start: number; cross: number; time: number; size: number; moved: boolean }

function DrawerSurface(props: DrawerContentProps) {
  const state = useDrawer()
  const direction = state.direction
  const options = state.options
  const vertical = () => direction() === 'top' || direction() === 'bottom'
  const sign = () => direction() === 'left' || direction() === 'top' ? -1 : 1
  const enabled = () => options.dismissible !== false && !options.disablePointerDismissal
  const withStops = () => !!options.snapPoints?.length
  const handle = () => options.showSwipeHandle ?? vertical()
  const { class: classProp, className = classProp, style, children, onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
    onLostPointerCapture, onClickCapture, onEscapeKeyDown, onInteractOutside, ...rest } = props
  let drag: Drag | undefined
  let ignoreClick = false
  const offset = (event: PointerEvent) => vertical() ? event.clientY : event.clientX
  const cross = (event: PointerEvent) => vertical() ? event.clientX : event.clientY
  function dimension() {
    const point = state.snap()
    if (!withStops() || point == null) return undefined
    if (typeof point === 'number') return point <= 1 ? point * 100 + (vertical() ? 'dvh' : 'dvw') : point + 'px'
    return point
  }
  function start(event: PointerEvent, node: HTMLElement) {
    ignoreClick = false
    if (!event.isPrimary || event.button !== 0 || event.defaultPrevented || !enabled() && !withStops()) return
    const target = event.target as HTMLElement
    if (target.closest('[data-slot=drawer-popup]') !== node) return
    const grip = target.closest('[data-slot=drawer-swipe-handle]')
    if (!grip && (options.handleOnly || target.closest('button, a, input, textarea, select, [contenteditable], [data-vaul-no-drag], [data-drawer-no-drag]'))) return
    if (!grip) {
      for (let item = target; item && item !== node; item = item.parentElement!) {
        if (vertical() ? item.scrollHeight > item.clientHeight : item.scrollWidth > item.clientWidth) return
      }
    }
    drag = { id: event.pointerId, side: direction(), start: offset(event), cross: cross(event), size: vertical() ? node.offsetHeight : node.offsetWidth,
      time: event.timeStamp, moved: false }
    if (grip) grip.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent, node: HTMLElement) {
    if (!drag || event.pointerId !== drag.id || event.defaultPrevented) return
    if (drag.side !== direction()) return finish(event, node, true)
    const distance = sign() * (offset(event) - drag.start)
    if (!drag.moved) {
      if (Math.abs(distance) < 5) return
      if (Math.abs(distance) < Math.abs(cross(event) - drag.cross)) { drag = undefined; return }
      if (!(event.target as HTMLElement).hasPointerCapture(event.pointerId)) node.setPointerCapture(event.pointerId)
      drag.moved = true
      node.setAttribute('data-dragging', '')
    }
    if (withStops()) node.style.setProperty('--drawer-drag-size', Math.max(0, drag.size - distance) + 'px')
    else {
      const amount = sign() * Math.max(0, distance)
      node.style.translate = vertical() ? '0 ' + amount + 'px' : amount + 'px 0'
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
    // Pointer capture can still synthesize a handle click after a cancelled drag.
    ignoreClick = true
    if (cancel || start.side !== direction()) return
    const next = resolveDrawerDrag({
      points: options.snapPoints ?? [], current: state.snap(), side: direction(), size: start.size,
      viewport: { width: window.innerWidth, height: window.innerHeight, rem: parseFloat(getComputedStyle(document.documentElement).fontSize) },
      dismissible: enabled(), sequential: options.snapToSequentialPoint, threshold: options.closeThreshold,
    }, sign() * (offset(event) - start.start), event.timeStamp - start.time)
    if (next === null) state.setOpen(false)
    else if (next !== undefined) state.setSnap(next)
    options.onRelease?.(event, next !== null)
  }
  return (
    <SheetContent
      side={direction()}
      showCloseButton={false}
      overlay={<DrawerOverlay />}
      data-slot="drawer-popup"
      data-swipe-axis={vertical() ? 'y' : 'x'}
      data-swipe-direction={direction() === 'top' ? 'up' : direction() === 'bottom' ? 'down' : direction()}
      data-snap-points={withStops() ? '' : undefined}
      data-drawer-direction={direction()}
      data-snap-point={state.snap()}
      style={typeof style === 'string' ? style + ';--drawer-size:' + (dimension() ?? 'auto') : { ...style, '--drawer-size': dimension() }}
      class={cn(
        'group/drawer-popup pointer-events-auto flex flex-col overflow-hidden text-sm transition-[height,width,translate] data-[dragging]:transition-none motion-reduce:transition-none',
        direction() === 'bottom' && 'rounded-t-xl',
        direction() === 'top' && 'flex-col-reverse rounded-b-xl',
        direction() === 'left' && 'flex-row-reverse rounded-r-xl',
        direction() === 'right' && 'flex-row rounded-l-xl',
        vertical() && (withStops() ? 'h-[var(--drawer-drag-size,var(--drawer-size))] max-h-dvh' : 'h-auto max-h-[80dvh]'),
        !vertical() && withStops() && 'w-[var(--drawer-drag-size,var(--drawer-size))] max-w-dvw sm:max-w-dvw',
        'cn-drawer-popup',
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
      <div data-slot="drawer-content" class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">{children}</div>
    </SheetContent>
  )
}

function DrawerViewport(props: DrawerContentProps) {
  const { options } = useDrawer()
  const modal = () => (typeof options.modal === 'function' ? options.modal() : options.modal) ?? true
  return (
    <div data-slot="drawer-viewport" data-modal={modal()} class="pointer-events-none fixed inset-0 z-50">
      <DrawerSurface {...props} />
    </div>
  )
}

export function DrawerContent(props: DrawerContentProps) {
  const portal = useContext(PortalContext)
  if (portal) return <DrawerViewport {...props} />
  return <DrawerPortal><DrawerViewport {...props} /></DrawerPortal>
}

export function DrawerSwipeHandle(props: JSX.IntrinsicElements['button'] & { children?: FictNode }) {
  const state = useDrawer()
  const direction = state.direction
  const vertical = () => direction() === 'top' || direction() === 'bottom'
  const { class: classProp, className = classProp, children, onKeyDown, onClick, ...rest } = props
  return (
    <button type="button" aria-label={state.options.snapPoints?.length ? 'Change drawer size' : 'Close drawer'}
      disabled={!state.options.snapPoints?.length && (state.options.dismissible === false || state.options.disablePointerDismissal)}
      data-slot="drawer-swipe-handle"
      class={cn('flex shrink-0 touch-none items-center justify-center self-center rounded-full focus-visible:ring-2',
        vertical() ? 'h-8 w-28' : 'h-28 w-8',
        children == null && 'cn-drawer-swipe-handle after:pointer-events-none after:block after:rounded-full after:bg-muted-foreground/40 group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-24 group-data-[swipe-axis=x]/drawer-popup:after:h-24 group-data-[swipe-axis=x]/drawer-popup:after:w-1',
        className)}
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
        const grow = { bottom: 'ArrowUp', top: 'ArrowDown', left: 'ArrowRight', right: 'ArrowLeft' }[direction()]
        const shrink = { bottom: 'ArrowDown', top: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight' }[direction()]
        if (event.key === grow || event.key === shrink) { event.preventDefault(); state.step(event.key === grow ? 1 : -1) }
      }} {...rest}>
      {children}
    </button>
  )
}
