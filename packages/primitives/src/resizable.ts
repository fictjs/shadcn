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
