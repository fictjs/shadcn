import { cubicControls } from './curves'

export type ChartKind = 'area' | 'bar' | 'line' | 'pie' | 'radar' | 'radial'
export type ChartSeries = { key: string; label?: string; color?: string }
export type ChartDatum = {
  index: number
  label: string
  row: object
  color: string
  values: { key: string; name: string; value: number; color: string }[]
}

export interface LayoutOptions {
  type: ChartKind
  data: readonly object[]
  series?: readonly ChartSeries[]
  category?: string
  width?: number
  height?: number
  grid?: boolean | 'circle' | 'polygon'
  gridFill?: boolean
  gridLevels?: number
  /** Draw radar value ticks at this angle in degrees clockwise from the top. */
  radiusAxisAngle?: number
  spokes?: boolean
  axes?: boolean | 'x' | 'y'
  tickFormatter?: (label: string, index: number) => string
  horizontal?: boolean
  /** Reverse the Cartesian category axis while keeping row indices stable. */
  reversed?: boolean
  stacked?: boolean | 'expand'
  curve?: 'linear' | 'step' | 'smooth' | 'natural' | 'monotone'
  dots?: boolean | 'color' | 'square'
  labels?: boolean | ((value: number, datum: ChartDatum) => string)
  /** Category names inside horizontal bars and pie slices. */
  insideLabels?: boolean
  /** Connect outside pie labels to their slices. */
  labelLines?: boolean
  innerRadius?: number
  outerRadius?: number
  startAngle?: number
  endAngle?: number
  separator?: number
  activeIndex?: number
  linesOnly?: boolean
  gradient?: boolean
  colorByDatum?: boolean
  centerText?: string
  centerLabel?: string
  padding?: number
  rounded?: number
}

type Position = { x: number; y: number }
type Attributes = Record<string, string | number | undefined>
type Mark = { type: 'path' | 'rect' | 'circle' | 'text'; attrs: Attributes; text?: string; dotSeries?: number }
type PlotGroup = Position & { datum: ChartDatum; marks: Mark[] }
export type Plot = {
  width: number
  height: number
  background: Mark[]
  series: Mark[]
  groups: PlotGroup[]
  foreground: Mark[]
  colors: string[]
}

const palette = ['#2563eb', '#0d9488', '#d97706', '#9333ea', '#e11d48']
const muted = 'var(--chart-tick, #64748b)'
const border = 'var(--chart-grid, #cbd5e1)'
const surface = 'var(--chart-surface, white)'
const finite = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? value : fallback
const positive = (value: unknown, fallback: number) => Math.max(1, finite(value, fallback))
const color = (index: number) => 'var(--chart-' + (index % 5 + 1) + ', ' + palette[index % 5] + ')'
const round = (value: number) => Math.round(value * 1000) / 1000
const xy = (point: Position) => round(point.x) + ',' + round(point.y)
const point = (center: Position, radius: number, angle: number) => ({
  x: center.x + Math.sin(angle) * radius,
  y: center.y - Math.cos(angle) * radius,
})

function path(d: string, attrs: Attributes): Mark {
  return { type: 'path', attrs: { d, fill: 'none', ...attrs } }
}

function text(x: number, y: number, label: string, attrs: Attributes = {}): Mark {
  return { type: 'text', attrs: { x, y, fill: muted, 'text-anchor': 'middle', 'font-size': 11, ...attrs }, text: label }
}

function dot({ x, y }: Position, fill: string, size = 4, square = false): Mark {
  return square
    ? { type: 'rect', attrs: { x: x - size, y: y - size, width: size * 2, height: size * 2, rx: 1, fill } }
    : { type: 'circle', attrs: { cx: x, cy: y, r: size, fill, stroke: surface, 'stroke-width': 1.5 } }
}

function line(points: Position[], curve: LayoutOptions['curve']) {
  const controls = curve === 'natural' || curve === 'monotone' ? cubicControls(points, curve) : undefined
  return points.map((current, index) => {
    if (index === 0) return 'M' + xy(current)
    const pair = controls?.[index - 1]
    if (pair) return 'C' + xy(pair[0]) + ' ' + xy(pair[1]) + ' ' + xy(current)
    const previous = points[index - 1]
    const mid = round((previous.x + current.x) / 2)
    if (curve === 'step') return 'H' + mid + 'V' + round(current.y) + 'H' + round(current.x)
    if (curve === 'smooth') return 'C' + mid + ',' + round(previous.y) + ' ' + mid + ',' + round(current.y) + ' ' + xy(current)
    return 'L' + xy(current)
  }).join('')
}

function arc(center: Position, radius: number, start: number, end: number) {
  const sweep = end > start ? 1 : 0
  // Splitting into two arcs also handles a full circle, where the endpoints coincide.
  const command = 'A' + round(radius) + ',' + round(radius) + ' 0 0 ' + sweep + ' '
  return command + xy(point(center, radius, (start + end) / 2)) + command + xy(point(center, radius, end))
}

function sector(center: Position, inner: number, outer: number, start: number, end: number) {
  return 'M' + xy(point(center, outer, start)) + arc(center, outer, start, end) + 'L' +
    (inner > 0 ? xy(point(center, inner, end)) + arc(center, inner, end, start) : xy(center)) + 'Z'
}

function normalize(options: LayoutOptions) {
  const series = options.series?.length ? options.series : [{ key: 'value' }]
  return options.data.map((row, index): ChartDatum => {
    const fields = row as Record<string, unknown>
    const fill = fields.fill ?? fields.color
    return {
      index, row,
      label: String(fields[options.category ?? 'label'] ?? index + 1),
      color: typeof fill === 'string' ? fill : color(index),
      values: series.map((item, i) => ({
        key: item.key, name: item.label ?? item.key, value: finite(fields[item.key]), color: item.color ?? color(i),
      })),
    }
  })
}

function labelFor(options: LayoutOptions, datum: ChartDatum, value: number) {
  return typeof options.labels === 'function' ? options.labels(value, datum) : String(value)
}

function cartesian(plot: Plot, options: LayoutOptions, data: ChartDatum[]) {
  const { type, stacked, axes = true, grid = true } = options
  const sideways = type === 'bar' && !!options.horizontal
  const xAxis = axes === true || axes === 'x'
  const yAxis = axes === true || axes === 'y'
  const padding = Math.max(0, finite(options.padding, 12))
  const left = padding + (yAxis ? sideways ? 65 : 34 : 0)
  const top = padding + (options.labels ? 12 : 0)
  const width = Math.max(1, plot.width - left - padding - (sideways && options.labels ? 35 : 0))
  const height = Math.max(1, plot.height - top - padding - (xAxis ? 22 : 0))
  const stride = (sideways ? height : width) / data.length
  const count = data[0].values.length
  let low = 0
  let high = 0
  const stack = data.map(datum => {
    let above = 0
    let below = 0
    const total = datum.values.reduce((sum, item) => sum + Math.abs(item.value), 0)
    return datum.values.map(({ value }) => {
      const delta = stacked === 'expand' && total ? value / total : value
      const from = stacked ? delta < 0 ? below : above : 0
      const to = from + delta
      if (delta < 0) below = to
      else above = to
      high = Math.max(high, to)
      low = Math.min(low, to)
      return { from, to }
    })
  })
  if (high === low) high = 1
  const scale = (value: number) => sideways
    ? left + (value - low) / (high - low) * width
    : top + (high - value) / (high - low) * height
  const center = (index: number) => {
    const position = options.reversed ? data.length - index - 1 : index
    return (sideways ? top : left) + stride * (position + 0.5)
  }
  for (let i = 0; i <= 4; i++) {
    const value = low + i * (high - low) / 4
    const at = scale(value)
    if (grid) plot.background.push(path(sideways ? `M${at} ${top}v${height}` : `M${left} ${at}h${width}`, { stroke: border, 'stroke-dasharray': '3 3' }))
    const label = stacked === 'expand' ? Math.round(value * 100) + '%' : String(round(value))
    if (sideways ? xAxis : yAxis) plot.background.push(sideways
      ? text(at, top + height + 18, label) : text(left - 7, at + 4, label, { 'text-anchor': 'end' }))
  }
  if (low < 0) plot.background.push(path(sideways ? `M${scale(0)} ${top}v${height}` : `M${left} ${scale(0)}h${width}`, { stroke: muted }))
  if (type !== 'bar') {
    for (let k = 0; k < count; k++) {
      const stroke = data[0].values[k].color
      const upper = stack.map((row, i) => ({ x: center(i), y: scale(row[k].to) }))
      const lower = stack.map((row, i) => ({ x: center(i), y: scale(row[k].from) })).reverse()
      const d = line(upper, options.curve ?? 'smooth')
      if (type === 'area') {
        plot.series.push(path(d + 'L' + line(lower, options.curve ?? 'smooth').slice(1) + 'Z', {
          fill: stroke, 'fill-opacity': options.gradient ? 1 : 0.22,
          'data-gradient': options.gradient ? k : undefined, 'data-series': k,
        }))
      }
      plot.series.push(path(d, { stroke, 'stroke-width': 2.25, 'stroke-linejoin': 'round', 'data-series': k }))
    }
  }

  for (const datum of data) {
    const i = datum.index
    const mid = center(i)
    const marks: Mark[] = []
    const barSize = stride * 0.72 / (stacked ? 1 : count)
    const slot = mid - stride * 0.36
    const peak = stack[i].reduce((p, v) => Math.max(p, v.to), 0)
    const focus = sideways ? { x: scale(peak), y: mid } : { x: mid, y: scale(peak) }
    marks.push({
      type: 'rect', attrs: { x: sideways ? left : mid - stride / 2, y: sideways ? mid - stride / 2 : top,
        width: sideways ? width : stride, height: sideways ? stride : height, fill: 'transparent' },
    })
    datum.values.forEach((entry, k) => {
      const start = scale(stack[i][k].from)
      const end = scale(stack[i][k].to)
      const pos = slot + (stacked ? 0 : k * barSize)
      const fill = options.colorByDatum ? datum.color : entry.color
      if (type === 'bar') {
        marks.push({ type: 'rect', attrs: {
          x: sideways ? Math.min(start, end) : pos, y: sideways ? pos : Math.min(start, end),
          width: sideways ? Math.abs(start - end) : barSize, height: sideways ? barSize : Math.abs(start - end),
          rx: options.rounded ?? (stacked ? 1 : 3), fill, 'data-series': k,
          ...(options.activeIndex === i ? { stroke: fill, 'stroke-width': 3, 'fill-opacity': 0.75 } : {}),
        } })
      } else if (options.dots || data.length === 1 || options.activeIndex === i) {
        const mark = dot({ x: mid, y: end }, options.dots === 'color' ? datum.color : fill, options.activeIndex === i ? 6 : 4, options.dots === 'square')
        mark.dotSeries = k
        marks.push(mark)
      }
      if (sideways && options.insideLabels && (!stacked || k === 0)) {
        const negative = entry.value < 0
        marks.push(text(start + (negative ? -8 : 8), pos + barSize / 2 + 4, datum.label, {
          fill: 'var(--background, white)', 'text-anchor': negative ? 'end' : 'start', 'font-size': 12,
        }))
      }
      if (options.labels) {
        const x = sideways ? end + 5 : type === 'bar' ? pos + barSize / 2 : mid
        marks.push(text(x, sideways ? mid + 4 : end + (entry.value < 0 ? 14 : -7), labelFor(options, datum, entry.value),
          { 'text-anchor': sideways ? 'start' : 'middle' }))
      }
    })
    if ((sideways ? yAxis : xAxis) && i % Math.max(1, Math.ceil((sideways ? 18 : 44) / stride)) === 0) {
      const tick = options.tickFormatter?.(datum.label, datum.index) ?? datum.label
      marks.push(sideways
        ? text(left - 7, mid + 4, tick, { 'text-anchor': 'end' })
        : text(mid, top + height + 18, tick))
    }
    plot.groups.push({ ...focus, datum, marks })
  }
}

function polar(plot: Plot, options: LayoutOptions, data: ChartDatum[]) {
  const center = { x: plot.width / 2, y: plot.height / 2 }
  const limit = Math.max(2, Math.min(center.x, center.y) - (options.labels ? 28 : options.type === 'radar' ? 30 : 12))
  const outer = Math.min(limit, positive(options.outerRadius, limit))
  const inner = Math.max(0, Math.min(outer - 1, finite(options.innerRadius, options.type === 'radial' ? outer * 0.28 : 0)))
  const max = data.reduce((largest, row) => Math.max(largest, ...row.values.map(item => item.value)), 0) || 1
  const start = finite(options.startAngle) * Math.PI / 180
  const extent = Math.max(-360, Math.min(360, finite(options.endAngle, 360) - finite(options.startAngle))) * Math.PI / 180
  const count = data[0].values.length

  if (options.type === 'radar') {
    const angle = (i: number) => start + i * Math.PI * 2 / data.length
    const onRing = (i: number, distance: number) => point(center, distance, angle(i))
    const levels = Math.min(20, Math.floor(positive(options.gridLevels, 4)))
    if (options.grid !== false) {
      for (let ring = levels; ring > 0; ring--) {
        const distance = outer * ring / levels
        const attrs = {
          stroke: border,
          fill: options.gridFill ? data[0].values[0].color : surface,
          'fill-opacity': options.gridFill && ring === levels ? 0.2 : 0,
        }
        plot.background.push(options.grid === 'circle'
          ? { type: 'circle', attrs: { cx: center.x, cy: center.y, r: distance, ...attrs } }
          : path(line(data.map(item => onRing(item.index, distance)), 'linear') + 'Z', attrs))
      }
      if (options.spokes !== false) for (const item of data) {
        plot.background.push(path('M' + xy(center) + 'L' + xy(onRing(item.index, outer)), { stroke: border }))
      }
    }
    const radius = (value: number) => inner + Math.max(0, value) / max * (outer - inner)
    if (options.radiusAxisAngle !== undefined && Number.isFinite(options.radiusAxisAngle)) {
      const axis = options.radiusAxisAngle * Math.PI / 180
      for (let i = 0; i <= levels; i++) {
        const value = max * i / levels
        const at = point(center, radius(value), axis)
        plot.foreground.push(text(at.x, at.y + 4, String(round(value)), {
          'paint-order': 'stroke', stroke: surface, 'stroke-width': 3, 'pointer-events': 'none',
        }))
      }
    }
    for (let k = 0; k < count; k++) {
      const color = data[0].values[k].color
      const points = data.map(item => onRing(item.index, radius(item.values[k].value)))
      plot.series.push(path(line(points, 'linear') + 'Z', {
        stroke: color, 'stroke-width': 2, fill: options.linesOnly ? 'none' : color, 'fill-opacity': 0.24, 'data-series': k,
      }))
    }
    for (const datum of data) {
      const marks: Mark[] = []
      const anchor = onRing(datum.index, radius(datum.values[0].value))
      const position = onRing(datum.index, outer + 17)
      marks.push(dot(anchor, 'transparent', 12))
      marks[0].attrs.stroke = 'none'
      if (options.dots) for (const [k, value] of datum.values.entries()) {
        const mark = dot(onRing(datum.index, radius(value.value)), value.color)
        mark.dotSeries = k
        marks.push(mark)
      }
      if (options.axes !== false) {
        const label = options.labels ? labelFor(options, datum, datum.values[0].value) : datum.label
        const lines = label.split('\n')
        lines.forEach((part, index) => {
          marks.push(text(position.x, position.y + 4 + (index - (lines.length - 1) / 2) * 13, part))
        })
      }
      plot.groups.push({ datum, marks, ...anchor })
    }
  } else if (options.type === 'pie') {
    const totals = data[0].values.map((_, k) => data.reduce((sum, row) => sum + Math.max(0, row.values[k].value), 0))
    const angles = totals.map(() => start)
    const rings = options.stacked ? count : 1
    const thickness = (outer - inner) / rings
    for (const datum of data) {
      const marks: Mark[] = []
      let anchor = center
      for (let k = 0; k < rings; k++) {
        const value = Math.max(0, datum.values[k].value)
        if (!totals[k] || !value) continue
        const from = angles[k]
        const to = from + extent * value / totals[k]
        angles[k] = to
        const radius = outer - k * thickness
        const active = datum.index === options.activeIndex
        const mid = (from + to) / 2
        const origin = active ? point(center, 5, mid) : center
        marks.push(path(sector(origin, radius - thickness, radius, from, to), {
          fill: datum.color, stroke: surface, 'stroke-width': options.separator ?? 2,
          'fill-opacity': k ? 0.6 : 1, 'data-series': k,
        }))
        if (k === 0) {
          anchor = point(origin, radius - thickness / 2, mid)
          if (options.insideLabels) {
            const position = point(origin, radius - thickness * 0.36, mid)
            marks.push(text(position.x, position.y + 4, datum.label, { fill: 'var(--background, white)' }))
          }
          if (options.labels) {
            if (options.labelLines) {
              marks.push(path('M' + xy(point(origin, radius, mid)) + 'L' + xy(point(origin, radius + 10, mid)), { stroke: datum.color }))
            }
            const position = point(origin, radius + 14, mid)
            marks.push(text(position.x, position.y + 4, labelFor(options, datum, value), {
              'text-anchor': position.x >= origin.x ? 'start' : 'end',
              fill: options.labelLines ? datum.color : 'currentColor',
            }))
          }
        }
      }
      if (marks.length) plot.groups.push({ ...anchor, datum, marks })
    }
  } else {
    const thickness = (outer - inner) / data.length
    const total = options.stacked
      ? data.reduce((m, row) => Math.max(m, row.values.reduce((sum, item) => sum + Math.max(0, item.value), 0)), 0) || 1
      : max
    for (const datum of data) {
      const radius = outer - thickness * (datum.index + 0.5)
      const props = { 'stroke-width': thickness * 0.76, 'stroke-linecap': options.rounded ? 'round' : 'butt' }
      const marks: Mark[] = []
      if (options.grid === 'circle') {
        plot.background.push({ type: 'circle', attrs: {
          cx: center.x, cy: center.y, r: radius, fill: 'none', stroke: border,
          'stroke-width': options.gridFill ? thickness : 1,
        } })
      } else if (options.grid !== false) {
        plot.background.push(path('M' + xy(point(center, radius, start)) + arc(center, radius, start, start + extent), {
          stroke: 'var(--chart-muted, #e2e8f0)', ...props,
        }))
      }
      let from = start
      for (const [k, item] of datum.values.entries()) {
        if (!options.stacked && k > 0) break
        const to = from + Math.max(0, item.value) / total * extent
        if (from !== to) marks.push(path('M' + xy(point(center, radius, from)) + arc(center, radius, from, to), {
          stroke: options.stacked ? item.color : datum.color, ...props, 'data-series': k,
        }))
        from = to
      }
      const anchor = point(center, radius, from)
      if (options.labels) {
        const label = point(center, radius, start)
        marks.push(text(label.x + 4, label.y + 4, labelFor(options, datum, datum.values[0].value), {
          'text-anchor': 'start', fill: 'currentColor',
        }))
      }
      plot.groups.push({ ...anchor, datum, marks })
    }
  }
  if (options.centerText) plot.foreground.push(text(center.x, center.y + 3, options.centerText, {
    'font-size': 23, 'font-weight': 600, fill: 'currentColor',
  }))
  if (options.centerLabel) plot.foreground.push(text(center.x, center.y + 21, options.centerLabel))
}

/** Pure geometry, shared by SSR and the browser without layout reads. */
export function buildPlot(options: LayoutOptions): Plot {
  const data = normalize(options)
  const plot: Plot = {
    width: positive(options.width, 440), height: positive(options.height, 248),
    background: [], groups: [], series: [], foreground: [],
    colors: data[0]?.values.map(value => value.color) ?? [],
  }
  if (!data.length) return plot
  if (options.type === 'bar' || options.type === 'line' || options.type === 'area') cartesian(plot, options, data)
  else polar(plot, options, data)
  return plot
}
