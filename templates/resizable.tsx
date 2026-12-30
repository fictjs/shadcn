import { createContext, createEffect, onDestroy, onMount, untrack, useContext, type JSX } from 'fict'
import { useId } from '@fictjs/id'
import { createPanelGroup, type GroupHandle, type GroupOptions, type PanelConfig, type PanelHandle } from '@fictjs/shadcn-primitives/resizable'
import { cn } from '@/lib/cn'

export type { GroupHandle, Layout, PanelHandle, PanelSize } from '@fictjs/shadcn-primitives/resizable'

type Div = JSX.IntrinsicElements['div']
type Orientation = 'horizontal' | 'vertical'
type Ref<T> = ((value: T | null) => void) | { current: T | null }
type GroupProps = Omit<Div, 'onLayout'> & GroupOptions & {
  direction?: Orientation
  orientation?: Orientation
  groupRef?: Ref<GroupHandle>
}
type PanelProps = Omit<Div, 'onResize'> & PanelConfig & { panelRef?: Ref<PanelHandle> }
type HandleProps = Div & { withHandle?: boolean; disabled?: boolean; onDragging?: (dragging: boolean) => void }

function attach<T>(ref: Ref<T> | null | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

function makeGroup(props: GroupProps) {
  return {
    ...createPanelGroup(props),
    vertical: () => (props.orientation ?? props.direction) === 'vertical',
    disabled: () => !!props.disabled,
  }
}

const Context = createContext<ReturnType<typeof makeGroup> | null>(null)

function usePanels() {
  const group = useContext(Context)
  if (!group) throw new Error('Resizable panels must be inside a ResizablePanelGroup')
  return group
}

export function ResizablePanelGroup(props: GroupProps) {
  const group = untrack(() => makeGroup(props))
  const { class: classProp, className = classProp, children, direction, orientation, disabled, defaultLayout,
    onLayoutChange, onLayoutChanged, onLayout, groupRef, ref, ...rest } = props
  let root: HTMLDivElement | null = null
  let disconnect: (() => void) | undefined
  function bind(node: HTMLDivElement | null) {
    root = node
    attach(ref, node)
  }
  onMount(() => {
    if (typeof window === 'undefined' || !root) return
    disconnect = group.connect(root)
    attach(groupRef, group.api)
  })
  onDestroy(() => { disconnect?.(); attach(groupRef, null) })
  return (
    <Context.Provider value={group}>
      <div ref={bind} data-slot="resizable-panel-group" data-direction={group.vertical() ? 'vertical' : 'horizontal'}
        class={cn('flex h-full w-full min-w-0 overflow-hidden rounded-lg border', group.vertical() && 'flex-col', className)} {...rest}>
        {children}
      </div>
    </Context.Provider>
  )
}

export function ResizablePanel(props: PanelProps) {
  const group = usePanels()
  const generated = useId()
  const { class: classProp, className = classProp, id, defaultSize, minSize, maxSize, disabled, collapsible, collapsedSize,
    panelRef, onResize, style, ref, ...rest } = props
  let unregister: (() => void) | undefined
  function bind(node: HTMLDivElement | null) {
    unregister?.()
    unregister = node ? group.register(node, props) : undefined
    attach(ref, node)
    attach(panelRef, node ? group.control(node) : null)
  }
  onDestroy(() => { unregister?.(); unregister = undefined })
  createEffect(() => {
    void [props.minSize, props.maxSize, props.collapsible, props.collapsedSize]
    if (typeof window !== 'undefined') group.schedule()
  })
  const basis = () => typeof defaultSize === 'number' ? defaultSize + '%' : defaultSize ?? '0px'
  return (
    <div id={id ?? generated()} ref={bind} data-slot="resizable-panel"
      class={cn('min-h-0 min-w-0 overflow-auto data-[collapsed]:overflow-hidden', className)}
      style={typeof style === 'string' ? style : { flex: '1 1 ' + basis(), ...style }} {...rest} />
  )
}

export function ResizableHandle(props: HandleProps) {
  const group = usePanels()
  const { class: classProp, className = classProp, withHandle, children, disabled, onDragging, onPointerDown,
    onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture, onKeyDown, ...rest } = props
  const inactive = () => !!disabled || group.disabled()
  function finish(event: PointerEvent, cancel: boolean) {
    if (group.end(cancel, event.pointerId)) onDragging?.(false)
  }
  return (
    <div role="separator" tabIndex={inactive() ? -1 : 0} aria-disabled={inactive()}
      aria-orientation={group.vertical() ? 'horizontal' : 'vertical'} data-slot="resizable-handle"
      class={cn(
        'relative flex shrink-0 touch-none items-center justify-center bg-border after:absolute focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring data-[resizing]:bg-primary aria-disabled:pointer-events-none',
        group.vertical() ? 'h-px w-full cursor-row-resize after:inset-x-0 after:h-3' : 'w-px self-stretch cursor-col-resize after:inset-y-0 after:w-3',
        className,
      )}
      onPointerDown={event => {
        onPointerDown?.(event)
        if (!inactive() && group.start(event)) onDragging?.(true)
      }}
      onPointerMove={event => { onPointerMove?.(event); if (!event.defaultPrevented) group.move(event) }}
      onPointerUp={event => { onPointerUp?.(event); finish(event, false) }}
      onPointerCancel={event => { onPointerCancel?.(event); finish(event, true) }}
      onLostPointerCapture={event => { onLostPointerCapture?.(event); finish(event, true) }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (inactive() || event.defaultPrevented) return
        if (event.key === 'Escape' && group.end(true)) { event.preventDefault(); onDragging?.(false) }
        else group.keydown(event)
      }} {...rest}>
      {children ?? (withHandle && (
        <div aria-hidden="true" data-slot="resizable-handle-icon"
          class={cn('z-10 flex h-5 w-3 shrink-0 items-center justify-center rounded-xs border bg-border text-xs', group.vertical() && 'rotate-90', 'cn-resizable-handle-icon')}>⠿</div>
      ))}
    </div>
  )
}
