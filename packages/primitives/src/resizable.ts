export type PanelLength = number | string
export type PanelSize = { asPercentage: number; inPixels: number }
export type Layout = Record<string, number>
export interface PanelOptions {
  defaultSize?: PanelLength
  minSize?: PanelLength
  maxSize?: PanelLength
  collapsible?: boolean
  collapsedSize?: PanelLength
  disabled?: boolean
}
export type Limits = { min: number; max: number; collapsed?: number }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Numeric sizes and percent strings are percentages. A CSS length is relative to
 * the space available to panels after subtracting handles, borders and gaps. */
export function panelPercent(size: PanelLength | undefined, total: number, fallback: number, rem = 16, em = rem) {
  if (typeof size === 'number') return Number.isFinite(size) ? clamp(size, 0, 100) : fallback
  const match = size?.trim().match(/^(\d*\.?\d+)(%|px|em|rem)?$/)
  if (!match) return fallback
  const n = Number(match[1])
  if (match[2] === '%' || !match[2]) return clamp(n, 0, 100)
  if (total <= 0) return fallback
  const factor = match[2] === 'rem' ? rem : match[2] === 'em' ? em : 1
  return clamp(n * factor * 100 / total, 0, 100)
}

export function panelLimits(panel: PanelOptions, total: number, rem = 16, em = rem): Limits {
  const min = panelPercent(panel.minSize, total, 0, rem, em)
  const max = Math.max(min, panelPercent(panel.maxSize, total, 100, rem, em))
  const collapsed = panel.collapsible ? Math.min(min, panelPercent(panel.collapsedSize, total, 0, rem, em)) : undefined
  return { min, max, collapsed }
}

const epsilon = 0.00001

/** Project an initial layout onto its feasible constraints without losing space. */
export function fitPanels(preferred: (number | undefined)[], limits: Limits[]) {
  if (limits.length !== preferred.length) throw new RangeError('Provide limits for each panel')
  const unset = preferred.filter(value => value == null).length
  const share = Math.max(0, 100 - preferred.reduce<number>((sum, n) => sum + (n ?? 0), 0)) / (unset || 1)
  const sizes = limits.map(({ min, max, collapsed }, index) => {
    const size = preferred[index] ?? share
    return collapsed != null && size === collapsed ? size : clamp(size, min, max)
  })
  for (let round = 0; round <= sizes.length; round++) {
    const delta = 100 - sizes.reduce((sum, n) => sum + n, 0)
    if (Math.abs(delta) < epsilon) break
    const adjustable = limits.map(({ min, max, collapsed }, i) => {
      if (sizes[i] === collapsed && preferred[i] === collapsed) return false
      return delta > 0 ? sizes[i] < max - epsilon : sizes[i] > min + epsilon
    })
    const count = adjustable.filter(Boolean).length
    if (!count) break
    sizes.forEach((size, i) => {
      if (adjustable[i]) sizes[i] = clamp(size + delta / count, limits[i].min, limits[i].max)
    })
  }
  const sum = sizes.reduce((total, n) => total + n, 0)
  // Impossible constraints still yield a usable proportional layout.
  return sizes.map(n => sum ? 100 * n / sum : 100 / sizes.length)
}

export function pairBounds(total: number, before: Limits, after: Limits) {
  return {
    min: Math.max(before.min, total - after.max),
    max: Math.min(before.max, total - after.min),
  }
}

export function resizePair(total: number, proposed: number, before: Limits, after: Limits) {
  const { min, max } = pairBounds(total, before, after)
  const left = before.collapsed
  const right = after.collapsed
  if (left != null && proposed < (left + before.min) / 2 && total - left <= after.max && total - left >= after.min) {
    return [left, total - left]
  }
  if (right != null && total - proposed < (right + after.min) / 2 && total - right <= before.max && total - right >= before.min) {
    return [total - right, right]
  }
  const value = min <= max ? clamp(proposed, min, max) : clamp(proposed, 0, total)
  return [value, total - value]
}

export type PanelHandle = {
  collapse(): void
  expand(): void
  isCollapsed(): boolean
  getSize(): PanelSize
  resize(size: PanelLength): void
}
export type GroupHandle = { getLayout(): Layout; setLayout(layout: Layout): void }
export type GroupOptions = {
  defaultLayout?: Layout
  disabled?: boolean
  onLayoutChange?: (layout: Layout) => void
  onLayoutChanged?: (layout: Layout) => void
  onLayout?: (sizes: number[]) => void
}
export type PanelConfig = PanelOptions & {
  onResize?: (size: PanelSize, previous: PanelSize | undefined, id: string) => void
}

type Drag = {
  handle: HTMLElement
  pointer: number
  initial: number[]
  index: number
  start: number
  sign: number
}

export function createPanelGroup(options: GroupOptions) {
  const panels = new Map<HTMLElement, PanelConfig>()
  const lastSize = new Map<HTMLElement, PanelSize>()
  const expanded = new Map<HTMLElement, number>()
  let host: HTMLElement | undefined
  let nodes: HTMLElement[] = []
  let limits: Limits[] = []
  let sizes: number[] = []
  let total = 0
  let rem = 16
  let drag: Drag | undefined
  let requested = false
  const vertical = () => host?.dataset.direction === 'vertical'
  const rtl = () => host && !vertical() && getComputedStyle(host).direction === 'rtl'
  const id = (node: HTMLElement) => node.id
  const getLayout = () => Object.fromEntries(nodes.map((node, i) => [id(node), sizes[i]])) as Layout
  const getSize = (index: number) => ({ asPercentage: sizes[index] ?? 0, inPixels: (sizes[index] ?? 0) * total / 100 })

  function commit(next: number[], finished: boolean) {
    const changed = sizes.length !== next.length || next.some((n, i) => Math.abs(sizes[i] - n) > epsilon)
    sizes = next
    nodes.forEach((node, i) => {
      const size = getSize(i)
      const previous = lastSize.get(node)
      node.style.flex = sizes[i] + ' 1 0px'
      const collapsed = sizes[i] === limits[i].collapsed
      node.toggleAttribute('data-collapsed', collapsed)
      node.inert = collapsed
      if (!collapsed) expanded.set(node, sizes[i])
      if (previous?.inPixels !== size.inPixels || previous.asPercentage !== size.asPercentage) {
        lastSize.set(node, size)
        panels.get(node)?.onResize?.(size, previous, id(node))
      }
      const handle = node.nextElementSibling as HTMLElement | null
      if (handle?.dataset.slot !== 'resizable-handle' || !limits[i + 1]) return
      const pair = sizes[i] + sizes[i + 1]
      const { min, max } = pairBounds(pair, limits[i], limits[i + 1])
      handle.setAttribute('aria-controls', id(node))
      handle.setAttribute('aria-valuemin', String(Math.round(limits[i].collapsed ?? min)))
      handle.setAttribute('aria-valuemax', String(Math.round(limits[i + 1].collapsed == null ? max : pair - limits[i + 1].collapsed!)))
      handle.setAttribute('aria-valuenow', String(Math.round(sizes[i])))
    })
    if (changed) {
      options.onLayoutChange?.(getLayout())
      options.onLayout?.(sizes.slice())
    }
    if (finished) options.onLayoutChanged?.(getLayout())
  }

  function refresh() {
    if (!host || !host.isConnected) return
    const styles = getComputedStyle(host)
    const main = vertical() ? 'height' : 'width'
    const children = Array.from(host.children) as HTMLElement[]
    const next = children.filter(node => panels.has(node))
    if (!next.length) return
    const gap = parseFloat(vertical() ? styles.rowGap : styles.columnGap) || 0
    const padding = vertical() ? parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
      : parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight)
    const available = (vertical() ? host.clientHeight : host.clientWidth) - padding - gap * (children.length - 1)
      - children.reduce((sum, node) => sum + (panels.has(node) ? 0 : node.getBoundingClientRect()[main]), 0)
    if (available <= 0) return
    total = available
    rem = parseFloat(getComputedStyle(host.ownerDocument.documentElement).fontSize) || 16
    const old = getLayout()
    const previous = nodes
    nodes = next
    limits = nodes.map(node => panelLimits(panels.get(node)!, total, rem, parseFloat(getComputedStyle(node).fontSize)))
    const preferred = nodes.map(node => {
      const size = panels.get(node)?.defaultSize
      return old[id(node)] ?? options.defaultLayout?.[id(node)]
        ?? (size == null ? undefined : panelPercent(size, total, 0, rem, parseFloat(getComputedStyle(node).fontSize)))
    })
    if (previous.some((node, i) => node !== nodes[i])) sizes = []
    commit(fitPanels(preferred, limits), false)
  }

  function schedule() {
    if (requested) return
    requested = true
    queueMicrotask(() => { requested = false; refresh() })
  }

  function connect(node: HTMLElement) {
    host = node
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    observer?.observe(node)
    const children = new MutationObserver(schedule)
    children.observe(node, { childList: true, attributes: true, attributeFilter: ['dir', 'data-direction'] })
    schedule()
    return () => {
      observer?.disconnect()
      children.disconnect()
      host = undefined
      drag = undefined
    }
  }

  function resize(index: number, target: number, initial = sizes, finished = true) {
    if (index < 0 || index + 1 >= nodes.length || options.disabled ||
        panels.get(nodes[index])?.disabled || panels.get(nodes[index + 1])?.disabled) return
    const next = initial.slice()
    const pair = next[index] + next[index + 1]
    next.splice(index, 2, ...resizePair(pair, target, limits[index], limits[index + 1]))
    commit(next, finished)
  }

  function indexAt(handle: HTMLElement) {
    return nodes.findIndex(node => node === handle.previousElementSibling)
  }

  function control(node: HTMLElement): PanelHandle {
    const index = () => nodes.indexOf(node)
    function set(size: number) {
      const i = index()
      if (i < 0) return
      if (i + 1 < nodes.length) resize(i, size)
      else if (i > 0) resize(i - 1, sizes[i - 1] + sizes[i] - size)
    }
    return {
      collapse() {
        const size = limits[index()]?.collapsed
        if (size != null) set(size)
      },
      expand() { if (this.isCollapsed()) set(expanded.get(node) ?? limits[index()].min) },
      isCollapsed: () => index() >= 0 && sizes[index()] === limits[index()].collapsed,
      getSize: () => getSize(index()),
      resize(size) { set(panelPercent(size, total, sizes[index()], rem, parseFloat(getComputedStyle(node).fontSize))) },
    }
  }

  function start(event: PointerEvent) {
    if (drag || event.defaultPrevented || event.button !== 0 || !event.isPrimary || options.disabled) return false
    const handle = event.currentTarget as HTMLElement
    const index = indexAt(handle)
    if (index < 0 || index + 1 >= nodes.length || panels.get(nodes[index])?.disabled || panels.get(nodes[index + 1])?.disabled) return false
    event.preventDefault()
    handle.focus({ preventScroll: true })
    handle.setPointerCapture(event.pointerId)
    handle.setAttribute('data-resizing', '')
    drag = { handle, pointer: event.pointerId, index, initial: sizes.slice(), sign: rtl() ? -1 : 1,
      start: vertical() ? event.clientY : event.clientX }
    return true
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== drag?.pointer || !drag) return
    const delta = (vertical() ? event.clientY : event.clientX) - drag.start
    resize(drag.index, drag.initial[drag.index] + drag.sign * delta * 100 / total, drag.initial, false)
  }

  function end(cancelled: boolean, pointer?: number) {
    if (!drag || (pointer != null && pointer !== drag.pointer)) return false
    const current = drag
    drag = undefined
    current.handle.removeAttribute('data-resizing')
    if (current.handle.hasPointerCapture(current.pointer)) current.handle.releasePointerCapture(current.pointer)
    if (cancelled && current.initial.length === sizes.length) commit(current.initial, true)
    else options.onLayoutChanged?.(getLayout())
    return true
  }

  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented || options.disabled) return
    const index = indexAt(event.currentTarget as HTMLElement)
    if (index < 0 || index + 1 >= nodes.length) return
    if (event.key === 'Escape' && drag) { event.preventDefault(); end(true); return }
    const key = event.key
    const back = vertical() ? 'ArrowUp' : 'ArrowLeft'
    const forward = vertical() ? 'ArrowDown' : 'ArrowRight'
    if (key === 'Enter' && limits[index].collapsed != null) {
      const panel = control(nodes[index])
      if (panel.isCollapsed()) panel.expand()
      else panel.collapse()
    } else if (key === 'Home' || key === 'End') resize(index, key === 'Home' ? 0 : 100)
    else if (key === back || key === forward) {
      const delta = (key === back ? -1 : 1) * (rtl() ? -1 : 1) * (event.shiftKey ? 10 : 1)
      const current = sizes[index]
      resize(index, current === limits[index].collapsed && delta > 0 ? limits[index].min : current + delta)
    } else return
    event.preventDefault()
  }

  const api: GroupHandle = {
    getLayout,
    setLayout(layout) {
      commit(fitPanels(nodes.map((node, index) => panelPercent(layout[id(node)], total, sizes[index])), limits), true)
    },
  }
  return {
    api, connect, control, start, move, end, keydown, schedule,
    register(node: HTMLElement, config: PanelConfig) {
      panels.set(node, config)
      schedule()
      return () => {
        end(true)
        panels.delete(node)
        lastSize.delete(node)
        expanded.delete(node)
        schedule()
      }
    },
  }
}
