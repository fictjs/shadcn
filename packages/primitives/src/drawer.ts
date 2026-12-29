export type SnapPoint = number | string
export type DrawerSide = 'top' | 'right' | 'bottom' | 'left'

export interface DrawerViewport { width: number; height: number; rem: number }

export function drawerSize(point: SnapPoint, side: DrawerSide, viewport: DrawerViewport) {
  const length = side === 'top' || side === 'bottom' ? viewport.height : viewport.width
  if (typeof point === 'number') {
    return Number.isFinite(point) && point > 0 ? Math.min(length, point <= 1 ? point * length : point) : 0
  }
  const match = point.trim().match(/^(\d*\.?\d+)(px|%|rem|vh|dvh|vw|dvw)$/)
  if (!match) return 0
  const unit = match[2]
  const factor = unit === 'px' ? 1 : unit === 'rem' ? viewport.rem : unit === '%' ? length / 100
    : unit.endsWith('vh') ? viewport.height / 100 : viewport.width / 100
  return Math.min(Number(match[1]) * factor, length)
}

export interface DrawerDrag {
  points: readonly SnapPoint[]
  current?: SnapPoint | null
  side: DrawerSide
  viewport: DrawerViewport
  size: number
  dismissible?: boolean
  sequential?: boolean
  threshold?: number
}

/** Positive drag distance always means towards the closing edge. */
export function resolveDrawerDrag(options: DrawerDrag, distance: number, elapsed: number) {
  const { points, size, current, viewport, side, dismissible = true } = options
  const stops = points.map(point => ({ point, size: drawerSize(point, side, viewport) }))
    .filter(stop => stop.size > 0).sort((a, b) => a.size - b.size)
  const threshold = Math.max(0.05, Math.min(1, options.threshold ?? 0.25))
  const flick = Math.abs(distance) >= 20 && Math.abs(distance) / Math.max(elapsed, 1) > 0.65
  if (!stops.length) {
    const close = distance > 0 && (flick || distance >= Math.max(24, size * threshold))
    return dismissible && close ? null : current
  }
  const base = stops.find(stop => stop.point === current)?.size ?? size
  const next = stops.filter(stop => distance > 0 ? stop.size < base : stop.size > base)
  if (distance > 0) next.reverse()
  if (!next.length) {
    return distance > 0 && dismissible && (flick || distance >= Math.max(24, base * threshold)) ? null : current
  }
  if (flick || options.sequential) {
    return flick || Math.abs(distance) >= Math.abs(next[0].size - base) / 2 ? next[0].point : current
  }
  const target = base - distance
  if (dismissible && target < stops[0].size / 2) return null
  return stops.reduce((best, stop) => Math.abs(stop.size - target) < Math.abs(best.size - target) ? stop : best).point
}
