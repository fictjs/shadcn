import { createContext, onDestroy, onMount, prop, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { renderElement, type RenderProps } from './render-element'

export type MessageScrollerDefaultScrollPosition = 'start' | 'end' | 'last-anchor'
export type MessageScrollerScrollAlign = 'start' | 'center' | 'end' | 'nearest'
export type MessageScrollerScrollOptions = {
  align?: MessageScrollerScrollAlign
  behavior?: ScrollBehavior
  scrollMargin?: number
}
export type MessageScrollerScrollable = { start: boolean; end: boolean }
export type MessageScrollerVisibilityState = { visibleMessageIds: string[]; currentAnchorId: string | null }
export type MessageScrollerProviderProps = {
  children?: FictNode
  autoScroll?: boolean
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  scrollEdgeThreshold?: number
  scrollMargin?: number
  scrollPreviousItemPeek?: number
}

type BoxProps = JSX.IntrinsicElements['div']
type Direction = 'start' | 'end'
type Jump = { id: string; options: MessageScrollerScrollOptions }
type Position = { id: string; offset: number }

function distance(value: number | undefined, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback
}

// Transcript rows are ordered vertically. Only the rows intersecting the viewport
// need a layout read after locating the first one.
function firstAfter(rows: HTMLElement[], y: number, edge: 'top' | 'bottom') {
  let low = 0
  let high = rows.length
  while (low < high) {
    const mid = (low + high) >>> 1
    if (rows[mid].getBoundingClientRect()[edge] > y) high = mid
    else low = mid + 1
  }
  return low
}

function controller(props: MessageScrollerProviderProps) {
  const edges = createSignal<MessageScrollerScrollable>({ start: false, end: false })
  const visibility = createSignal<MessageScrollerVisibilityState>({ visibleMessageIds: [], currentAnchorId: null })
  const pending = createSignal(props.defaultScrollPosition !== 'start')
  const threshold = () => distance(props.scrollEdgeThreshold, 8)
  const margin = () => distance(props.scrollMargin, 0)
  const readingLine = () => margin() + distance(props.scrollPreviousItemPeek, 64)
  let viewport: HTMLDivElement | null = null
  let content: HTMLDivElement | null = null
  let spacer: HTMLDivElement | null = null
  let rows: HTMLElement[] = []
  let anchors: HTMLElement[] = []
  const ids = new Map<string, HTMLElement>()
  // Key snapshots survive both replaced nodes and in-place dataset changes.
  const key = (row: HTMLElement) => row.dataset.messageId || row
  let firstKey: string | HTMLElement | undefined
  let anchorKeys = new Set<string | HTMLElement>()
  let readers = 0
  let opened = false
  let following = false
  let held: HTMLElement | null = null
  let queued: Jump | null = null
  let saved: Position | null = null
  let preserve = true
  let spacerSize = 0
  let gap = 0
  let mounted = false
  let frame = 0
  let scrolling = false
  let moving = false
  let requestedTop: number | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let disconnect: (() => void) | undefined

  function realEnd() {
    if (!viewport) return 0
    // Artificial tail space lets a short, streaming reply hold its heading at
    // the reading line. It must never count as another unread message.
    return Math.max(0, viewport.scrollHeight - viewport.clientHeight - spacerSize)
  }

  function setSpacer(extra: number) {
    if (!spacer) return
    const size = Math.max(0, Math.ceil(extra))
    const margin = size && gap ? -gap + 'px' : ''
    if (size === spacerSize && spacer.hidden === (size === 0) && spacer.style.marginTop === margin) return
    spacerSize = size
    spacer.hidden = size === 0
    spacer.style.marginTop = margin
    spacer.style.height = size + 'px'
    spacer.style.flexShrink = '0'
  }

  function update() {
    if (!viewport) return
    const start = viewport.scrollTop > threshold()
    const end = realEnd() - viewport.scrollTop > threshold()
    if (edges().start !== start || edges().end !== end) edges({ start, end })
    if (!preserve && !readers) return
    const rect = viewport.getBoundingClientRect()
    const first = rows[firstAfter(rows, rect.top, 'bottom')]
    saved = first?.dataset.messageId ? { id: first.dataset.messageId, offset: first.getBoundingClientRect().top - rect.top } : null
    if (!readers) return
    const line = rect.top + readingLine()
    const currentAnchorId = anchors[firstAfter(anchors, line + 0.5, 'top') - 1]?.dataset.messageId ?? null
    const visibleMessageIds: string[] = []
    for (let i = firstAfter(rows, line, 'bottom'); i < rows.length; i++) {
      const row = rows[i]
      if (row.getBoundingClientRect().top >= rect.bottom) break
      if (row.dataset.messageId) visibleMessageIds.push(row.dataset.messageId)
    }
    const before = visibility()
    if (currentAnchorId !== before.currentAnchorId || visibleMessageIds.length !== before.visibleMessageIds.length ||
        visibleMessageIds.some((id, i) => id !== before.visibleMessageIds[i])) {
      visibility({ currentAnchorId, visibleMessageIds })
    }
  }

  function settle() {
    clearTimeout(timer)
    moving = false
    viewport?.removeAttribute('data-autoscrolling')
  }

  function move(top: number, behavior: ScrollBehavior = 'instant') {
    if (!viewport) return
    settle()
    if (behavior === 'smooth' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      moving = true
      viewport.setAttribute('data-autoscrolling', '')
      timer = setTimeout(settle, 350)
      viewport.scrollTo({ top, behavior })
    } else if (Math.abs(viewport.scrollTop - top) > 0.5) {
      viewport.scrollTop = Math.max(0, top)
      requestedTop = viewport.scrollTop
    }
    update()
  }

  function offset(row: HTMLElement) {
    if (!viewport) return 0
    return row.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop
  }

  function padding() {
    const style = content && getComputedStyle(content)
    return {
      start: style ? parseFloat(style.paddingTop) || 0 : 0,
      end: style ? parseFloat(style.paddingBottom) || 0 : 0,
    }
  }

  // Measure the actual last row rather than scrollHeight, which includes the
  // spacer and may also include unused space in a min-height:100% transcript.
  function reserve(target: number, paddingEnd: number) {
    const last = rows.at(-1)
    if (!viewport || !last) return
    const bottom = last.getBoundingClientRect().bottom - viewport.getBoundingClientRect().top + viewport.scrollTop
    setSpacer(target + viewport.clientHeight - bottom - paddingEnd)
  }

  function jump(id: string, options: MessageScrollerScrollOptions = {}) {
    const row = ids.get(id)
    if (!viewport || !row) {
      // A restore before the first batch is a handled command. A typo in
      // an existing transcript must not move the reader on some later append.
      if (!row && rows.length) return false
      queued = { id, options }
      opened = true
      return true
    }
    queued = null
    held = null
    following = false
    opened = true
    const inset = distance(options.scrollMargin, margin())
    const pad = padding()
    const top = offset(row)
    const height = row.getBoundingClientRect().height
    const bottom = top + height - viewport.clientHeight + pad.end
    let target = top - pad.start - inset
    if (options.align === 'end') target = bottom + inset
    if (options.align === 'center') target -= (Math.max(0, viewport.clientHeight - pad.start - pad.end) - height) / 2
    if (options.align === 'nearest') {
      const current = viewport.scrollTop
      if (top >= current + pad.start) target = bottom > current ? bottom + inset : current
    }
    reserve(Math.max(0, target), pad.end)
    move(target, options.behavior)
    return true
  }

  function edge(direction: Direction, options?: MessageScrollerScrollOptions) {
    if (!viewport) return false
    queued = null
    held = null
    opened = true
    following = direction === 'end' && !!props.autoScroll
    setSpacer(0)
    move(direction === 'end' ? realEnd() : 0, options?.behavior)
    return true
  }

  function reconcile(structureChanged: boolean) {
    if (!content || !viewport) return
    const previous = saved
    let appended: HTMLElement[] = []
    let prepended = false
    if (structureChanged) {
      rows = Array.from(content.children).filter((node): node is HTMLElement => node instanceof HTMLElement && node !== spacer)
      anchors = rows.filter(row => row.dataset.scrollAnchor === 'true')
      prepended = firstKey !== undefined && rows.findIndex(row => key(row) === firstKey) > 0
      if (!prepended) appended = anchors.filter(row => !anchorKeys.has(key(row)))
      firstKey = rows.length ? key(rows[0]) : undefined
      anchorKeys = new Set(anchors.map(key))
      ids.clear()
      for (const row of rows) if (row.dataset.messageId) ids.set(row.dataset.messageId, row)
      if (held && !anchors.includes(held)) {
        const replacement = held.dataset.messageId && ids.get(held.dataset.messageId)
        held = replacement && anchorKeys.has(key(replacement)) ? replacement : null
      }
    }
    gap = parseFloat(getComputedStyle(content).rowGap) || 0
    pending(false)
    if (!rows.length) {
      setSpacer(0)
      update()
      return
    }
    if (queued && jump(queued.id, queued.options)) return
    if (!opened) {
      opened = true
      const mode = props.defaultScrollPosition ?? 'end'
      const last = anchors.at(-1)
      const target = mode === 'start' ? 0 : mode === 'last-anchor' && last
        ? Math.min(realEnd(), offset(last) - padding().start - readingLine()) : realEnd()
      move(target)
      following = !!props.autoScroll && !edges().end
      return
    }
    if (preserve && prepended && previous) {
      const restore = ids.get(previous.id)
      if (restore) {
        move(offset(restore) - previous.offset)
        return
      }
    }
    if (appended.length && !(appended.length > 1 && following && props.autoScroll)) {
      held = appended.at(-1) ?? null
      following = false
    }
    if (held) {
      const pad = padding()
      const target = Math.max(0, offset(held) - pad.start - readingLine())
      const filling = spacerSize > 0 && !appended.length
      reserve(target, pad.end)
      // A tall placeholder may temporarily make the spacer unnecessary.
      // Keep the turn anchored until the reader moves or a stream actually
      // fills the reserved space with autoScroll enabled.
      if (filling && !spacerSize && props.autoScroll) {
        held = null
        following = true
        move(realEnd())
      } else {
        move(target)
      }
    } else if (following && props.autoScroll) {
      setSpacer(0)
      move(realEnd())
    } else {
      if (spacerSize) setSpacer(viewport.scrollTop - realEnd())
      update()
    }
  }

  function intent() {
    requestedTop = null
    settle()
    held = null
    queued = null
    following = false
  }

  function scroll() {
    if (!viewport) return
    // A browser can deliver our scroll event *after* the next reply grows.
    // Compare with the requested offset, not the now different content height.
    const acknowledged = requestedTop !== null && Math.abs(viewport.scrollTop - requestedTop) <= 0.5
    requestedTop = null
    if (acknowledged) {
      schedule()
      return
    }
    if (!moving && held) {
      // A shrinking reply clamps scrollTop before ResizeObserver runs.
      // Distinguish that clamp from dragging the scrollbar away.
      const target = Math.max(0, offset(held) - padding().start - readingLine())
      const available = viewport.scrollHeight - viewport.clientHeight
      if (Math.abs(viewport.scrollTop - Math.min(target, available)) > 1) held = null
    }
    if (!moving && !held) {
      if (spacerSize) setSpacer(viewport.scrollTop - realEnd())
      following = !!props.autoScroll && !spacerSize && realEnd() - viewport.scrollTop <= threshold()
    }
    if (scrolling) return
    scrolling = true
    schedule()
  }

  let resize = false
  let structure = false
  function schedule() {
    if (frame || !mounted) return
    frame = requestAnimationFrame(() => {
      frame = 0
      scrolling = false
      const rebuild = structure
      const layout = resize
      structure = resize = false
      if (rebuild || layout) reconcile(rebuild)
      else update()
    })
  }

  function bind() {
    disconnect?.()
    if (!mounted || !viewport || !content || !spacer) return
    const box = viewport
    const resizeListener = () => { resize = true; schedule() }
    const key = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) intent()
    }
    const observer = new MutationObserver(() => { structure = true; schedule() })
    observer.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-scroll-anchor', 'data-message-id'] })
    const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resizeListener)
    size?.observe(box)
    size?.observe(content)
    const original = box.style.overflowAnchor
    box.style.overflowAnchor = 'none'
    box.addEventListener('scroll', scroll, { passive: true })
    box.addEventListener('wheel', intent, { passive: true })
    box.addEventListener('touchmove', intent, { passive: true })
    box.addEventListener('keydown', key)
    window.addEventListener('resize', resizeListener)
    disconnect = () => {
      observer.disconnect()
      size?.disconnect()
      box.style.overflowAnchor = original
      box.removeEventListener('scroll', scroll)
      box.removeEventListener('wheel', intent)
      box.removeEventListener('touchmove', intent)
      box.removeEventListener('keydown', key)
      window.removeEventListener('resize', resizeListener)
      cancelAnimationFrame(frame)
      scrolling = false
      frame = 0
      settle()
      disconnect = undefined
    }
    reconcile(true)
  }

  onMount(() => {
    // Fict SSR can flush mount callbacks against its virtual document.
    if (typeof window === 'undefined' || typeof MutationObserver === 'undefined') return
    mounted = true
    bind()
  })
  onDestroy(() => { mounted = false; disconnect?.(); ids.clear() })
  return {
    pending,
    edges,
    visibility,
    observe() {
      readers++
      onDestroy(() => { readers-- })
      schedule()
    },
    commands: {
      scrollToMessage: jump,
      scrollToStart: (options?: MessageScrollerScrollOptions) => edge('start', options),
      scrollToEnd: (options?: MessageScrollerScrollOptions) => edge('end', options),
    },
    viewport(node: HTMLDivElement | null, keep: boolean) { viewport = node; preserve = keep; bind() },
    content(node: HTMLDivElement | null) { content = node; bind() },
    spacer(node: HTMLDivElement | null) { spacer = node; bind() },
  }
}

const Scope = createContext<ReturnType<typeof controller> | null>(null)

function useScope() {
  const scope = useContext(Scope)
  if (!scope) throw new Error('MessageScroller parts require a MessageScroller.Provider')
  return scope
}

function attach(node: HTMLDivElement | null, ref: BoxProps['ref']) {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

export function useMessageScroller() {
  return useScope().commands
}

export function useMessageScrollerScrollable(): MessageScrollerScrollable {
  const { edges } = useScope()
  return { get start() { return edges().start }, get end() { return edges().end } }
}

export function useMessageScrollerVisibility(): MessageScrollerVisibilityState {
  const scope = useScope()
  scope.observe()
  return {
    get visibleMessageIds() { return scope.visibility().visibleMessageIds },
    get currentAnchorId() { return scope.visibility().currentAnchorId },
  }
}

function Provider(props: MessageScrollerProviderProps): JSX.Element {
  const scope = controller(props)
  return <Scope.Provider value={scope}>{props.children}</Scope.Provider>
}

function Root(props: BoxProps): JSX.Element {
  const scope = useScope()
  const state: Record<string, unknown> = { 'data-pending-scroll': prop(() => scope.pending() ? '' : undefined) }
  // Preserve the prop getter when this source is compiled again by a consuming app.
  return jsx('div', { ...props, ...state })
}

function Viewport(props: BoxProps & { preserveScrollOnPrepend?: boolean }): JSX.Element {
  const { ref, preserveScrollOnPrepend = true, ...rest } = props
  const scope = useScope()
  const state: Record<string, unknown> = { 'data-pending-scroll': prop(() => scope.pending() ? '' : undefined) }
  return <div role='region' aria-label='Messages' tabIndex={0} {...rest} {...state} ref={node => {
    scope.viewport(node, preserveScrollOnPrepend)
    attach(node, ref)
  }} />
}

function Content(props: BoxProps & { spacerClassName?: string }): JSX.Element {
  const { ref, children, spacerClassName, ...rest } = props
  const scope = useScope()
  return (
    <div role='log' aria-relevant='additions' {...rest} ref={node => {
      scope.content(node)
      attach(node, ref)
    }}>
      {children}
      <div ref={scope.spacer} aria-hidden='true' data-message-scroller-spacer='' hidden class={spacerClassName} />
    </div>
  )
}

function Item(props: BoxProps & { messageId?: string; scrollAnchor?: boolean }): JSX.Element {
  const { messageId, scrollAnchor, ...rest } = props
  return <div data-message-id={messageId} data-scroll-anchor={scrollAnchor ? 'true' : 'false'} {...rest} />
}

type ButtonState = { active: boolean; direction: Direction }
type ButtonProps = JSX.IntrinsicElements['button'] & RenderProps<'button', ButtonState> & {
  behavior?: ScrollBehavior
  direction?: Direction
}

function Button(props: ButtonProps): JSX.Element {
  const { direction = 'end', behavior = 'smooth', children, onClick, tabIndex, ...rest } = props
  const scope = useScope()
  const active = () => scope.edges()[direction]
  const state: Record<string, unknown> = {
    'data-active': prop(() => String(active())),
    inert: prop(() => !active()),
    tabIndex: prop(() => active() ? tabIndex : -1),
  }
  const click: NonNullable<ButtonProps['onClick']> = event => {
    if (!active()) return
    onClick?.(event)
    if (event.defaultPrevented) return
    event.currentTarget.blur()
    untrack(() => direction === 'start'
      ? scope.commands.scrollToStart({ behavior })
      : scope.commands.scrollToEnd({ behavior }))
  }
  return renderElement('button', {
    type: 'button', 'data-direction': direction, ...rest, ...state,
    onClick: click, children: children ?? 'Scroll to ' + direction,
  }, { direction, get active() { return active() } })
}

export const MessageScroller = { Provider, Root, Viewport, Content, Item, Button }
