import { createEffect, createMemo, onDestroy, untrack, type FictNode, type JSX } from 'fict'
import { createSignal, reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { useId } from '@fictjs/id'

import { buildPlot, type ChartDatum, type LayoutOptions, type Plot } from './layout'

export { buildPlot } from './layout'
export type { ChartDatum, ChartKind, ChartSeries, LayoutOptions, Plot } from './layout'

export type ChartDotProps = {
  cx: number
  cy: number
  color: string
  datum: ChartDatum
  seriesIndex: number
}

export type ChartPlotProps = Omit<LayoutOptions, 'data' | 'dots'> & {
  dots?: LayoutOptions['dots'] | ((point: ChartDotProps) => FictNode)
  data: readonly object[] | (() => readonly object[])
  /** Use the container's measured width with a fixed viewBox height. */
  responsive?: boolean
  class?: string
  className?: string
  label?: string
  empty?: FictNode
  tooltip?: boolean | ((datum: ChartDatum) => FictNode)
  interaction?: ReturnType<typeof createChartInteraction>
  onActiveChange?: (datum: ChartDatum | null) => void
  onSelect?: (datum: ChartDatum) => void
}

type Group = Plot['groups'][number]
type Mark = Plot['background'][number]

type LayoutReader = () => Plot
type Selection = { plot: LayoutReader; group: Group }
type TooltipOptions = { defaultIndex?: number; cursor?: boolean; active?: boolean }

// A container and its sibling tooltip share the exact plotted groups. In
// particular pie charts can omit zero-weight rows, so array offsets alone
// cannot identify the initial datum.
export function createChartInteraction() {
  const plots = createSignal<LayoutReader[]>([])
  const options = createSignal<TooltipOptions | null>(null)
  // undefined means untouched. null means explicitly dismissed.
  const selected = createSignal<Selection | null | undefined>(undefined)
  const current = createMemo(() => {
    const choice = selected()
    if (choice !== undefined) return choice
    const index = options()?.defaultIndex
    if (index === undefined || !Number.isSafeInteger(index) || index < 0) return null
    const plot = plots()[0]
    const group = plot?.().groups.find(item => item.datum.index === index)
    return group ? { plot, group } : null
  })
  return {
    connect(plot: LayoutReader) {
      plots([...untrack(plots), plot])
      return () => {
        if (untrack(selected)?.plot === plot) selected(null)
        plots(untrack(plots).filter(read => read !== plot))
      }
    },
    tooltip(next: TooltipOptions) {
      options(next)
      return () => { if (untrack(options) === next) options(null) }
    },
    select(plot: LayoutReader, group: Group | null) {
      if (group) selected({ plot, group })
      else if (untrack(selected)?.plot === plot) selected(null)
    },
    active: () => current()?.group.datum,
    cursor(plot: LayoutReader) {
      const config = options()
      if (!config || config.active === false || config.cursor === false) return null
      const choice = current()
      return choice?.plot === plot ? choice.group : null
    },
  }
}

function draw(mark: Mark, index: number, id: string) {
  const gradient = mark.attrs['data-gradient']
  const fill = gradient === undefined ? mark.attrs.fill : 'url(#' + id + '-' + gradient + ')'
  return jsx(mark.type, { ...mark.attrs, fill, children: mark.text }, index)
}

function description(datum: ChartDatum) {
  return [datum.label, ...datum.values.map(item => item.name + ' ' + item.value)].join(', ')
}

function makeChart(props: ChartPlotProps, id: string) {
  const measured = createSignal(0)
  function measure(host: HTMLDivElement | null) {
    return createEffect(() => {
      if (!host || !props.responsive || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(([entry]) => {
        // A hidden panel reports zero. Keep the last usable layout until it reopens.
        const width = entry?.contentRect.width
        if (width > 0) measured(width)
      })
      observer.observe(host)
      return () => observer.disconnect()
    })
  }
  const rows = createMemo(() => typeof props.data === 'function' ? props.data() : props.data)
  // The default selection can also be read before the SVG mounts. Pointer
  // and keyboard changes reuse the groups that were drawn in the SVG.
  const options = createMemo(() => {
    const { dots, responsive, ...settings } = props
    const width = (responsive && measured()) || settings.width
    return { ...settings, width, data: rows(), dots: typeof dots === 'function' ? true : dots }
  })
  const layout = () => buildPlot(options())
  const active = createSignal<Group | null>(null)
  // Rove within the existing SVG without rebuilding the plot on every key.
  const keyboard = { index: 0 }
  const interaction = untrack(() => props.interaction)
  if (interaction) onDestroy(interaction.connect(layout))

  function highlight(group: Group | null) {
    if (untrack(active) === group) return
    active(group)
    interaction?.select(layout, group)
    props.onActiveChange?.(group?.datum ?? null)
  }

  // A layout change can move a focused point without firing another focus
  // event. Follow the same row, but clear it if it disappears or is replaced.
  createEffect(() => {
    const settings = options()
    const previous = untrack(active)
    if (!previous) return
    const { groups } = buildPlot(settings)
    const { index, row } = previous.datum
    const next = groups[index]?.datum.index === index
      ? groups[index] : groups.find(group => group.datum.index === index)
    if (!next || next.datum.row !== row) {
      untrack(() => highlight(null))
    } else if (next !== previous) {
      active(next)
      if (interaction && untrack(interaction.active) === previous.datum) interaction.select(layout, next)
    }
  })

  function cursor() {
    const group = interaction?.cursor(layout)
    if (!group || (props.type !== 'bar' && props.type !== 'line' && props.type !== 'area')) return null
    const { x, y, width, height } = group.marks[0].attrs
    const attrs = { 'data-slot': 'chart-cursor', 'aria-hidden': 'true', 'pointer-events': 'none' }
    return props.type === 'bar'
      ? jsx('rect', { ...attrs, x, y, width, height, fill: 'var(--muted, #94a3b8)', 'fill-opacity': 0.55 })
      : jsx('path', { ...attrs, d: 'M' + group.x + ' ' + y + 'v' + height, stroke: 'var(--border, #94a3b8)' })
  }

  function graphic() {
    const data = rows()
    const plot = layout()
    const focusable = interaction || props.tooltip || props.onSelect || props.onActiveChange
    if (keyboard.index >= plot.groups.length) keyboard.index = 0
    const sideways = props.type === 'bar' && props.horizontal
    const reversed = props.reversed && (props.type === 'bar' || props.type === 'line' || props.type === 'area')
    const dots = props.dots
    // SVG focus listeners alone can add static points to the browser's Tab order.
    function pointEvents(group: Group, index: number) {
      return {
        tabIndex: keyboard.index === index ? 0 : -1,
        // Scrolling to a focused point can fire pointerenter on a different
        // point under a stationary mouse. Only take over on actual input.
        onPointerMove: () => highlight(group),
        onPointerDown: () => highlight(group),
        onPointerLeave(event: PointerEvent) {
          const node = event.currentTarget as SVGGElement
          if (node.ownerDocument.activeElement !== node && untrack(active)?.datum.index === group.datum.index) {
            highlight(null)
          }
        },
        onFocus(event: FocusEvent) {
          const point = event.currentTarget as SVGGElement
          if (point.tabIndex !== 0) {
            const previous = point.parentElement?.querySelector<SVGGElement>('[data-chart-point][tabindex="0"]')
            if (previous) previous.tabIndex = -1
            point.tabIndex = 0
          }
          keyboard.index = index
          highlight(group)
        },
        onBlur: () => highlight(null),
        onClick: () => props.onSelect?.(group.datum),
        onKeyDown(event: KeyboardEvent) {
          if (event.key === 'Escape') highlight(null)
          else if (props.onSelect && (event.key === ' ' || event.key === 'Enter')) {
            event.preventDefault()
            props.onSelect(group.datum)
          } else if (event.key === 'Home' || event.key === 'End' ||
            event.key === 'ArrowLeft' || event.key === 'ArrowRight' ||
            (sideways && (event.key === 'ArrowUp' || event.key === 'ArrowDown'))) {
            event.preventDefault()
            const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
            const delta = forward !== !!reversed ? 1 : -1
            const points = (event.currentTarget as SVGGElement).parentElement?.querySelectorAll<SVGGElement>('[data-chart-point]')
            if (!points?.length) return
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? points.length - 1
              : (index + delta + points.length) % points.length
            points[next]?.focus()
          }
        },
      }
    }

    const marks = (values: Mark[], datum?: ChartDatum) => values.map((mark, index) => {
      if (typeof dots !== 'function' || !datum || mark.dotSeries === undefined) return draw(mark, index, id)
      const seriesIndex = mark.dotSeries
      const children = dots({
        cx: Number(mark.attrs.cx), cy: Number(mark.attrs.cy),
        color: datum.values[seriesIndex].color, datum, seriesIndex,
      })
      return jsx('g', { 'data-chart-dot': seriesIndex, children }, index)
    })
    const label = props.label ?? props.type + ' chart'
    if (!data.length) return jsx('div', { role: 'status', children: props.empty ?? 'No data' })
    const title = jsx('title', { children: label })
    const definitions = props.gradient ? jsx('defs', {
      children: plot.colors.map((color, index) => jsx('linearGradient', {
        id: id + '-' + index, x1: '0%', y1: '0%', x2: '0%', y2: '100%',
        children: [jsx('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': 0.65 }),
          jsx('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0.04 })],
      }, index)),
    }) : null

    return jsx('svg', {
      viewBox: '0 0 ' + plot.width + ' ' + plot.height,
      width: '100%', role: 'group', 'aria-label': label, 'data-chart-type': props.type,
      style: { display: 'block', maxWidth: '100%', height: 'auto', overflow: 'visible' },
      children: [
        title, definitions,
        jsx('g', { children: marks(plot.background) }, 'background'),
        interaction ? reactive(cursor) : null,
        jsx('g', { children: marks(plot.series) }, 'series'),
        ...plot.groups.map((group, index) => jsx('g', {
          'data-chart-point': group.datum.index,
          'aria-label': description(group.datum),
          role: props.onSelect ? 'button' : 'img',
          ...(focusable ? pointEvents(group, index) : {}),
          children: marks(group.marks, group.datum),
        }, group.datum.index)),
        jsx('g', { children: marks(plot.foreground) }, 'foreground'),
      ],
    })
  }

  function tooltip() {
    const group = active()
    if (!props.tooltip || !group) return null
    if (rows()[group.datum.index] !== group.datum.row) return null
    const x = group.x * 100 / (options().width || 440)
    const y = group.y * 100 / (props.height || 248)
    const custom = typeof props.tooltip === 'function'
    return jsx('div', {
      'data-slot': 'chart-hover',
      role: custom ? undefined : 'tooltip',
      style: {
        pointerEvents: 'none', position: 'absolute', zIndex: 5, left: x + '%', top: y + '%',
        transform: 'translate(' + (x < 25 ? '0%' : x > 75 ? '-100%' : '-50%') + ', ' + (y < 30 ? '8px' : 'calc(-100% - 8px)') + ')',
        ...(custom ? {} : {
          borderRadius: '0.5rem', padding: '0.5rem', background: 'var(--chart-popover,white)', color: 'var(--chart-popover-foreground,black)',
          boxShadow: '0 2px 12px #0002', fontSize: '12px', whiteSpace: 'nowrap',
        }),
      },
      children: typeof props.tooltip === 'function' ? props.tooltip(group.datum) : description(group.datum),
    })
  }

  return jsx('div', {
    ref: 'responsive' in props ? measure : undefined,
    class: reactive(() => props.className ?? props.class), 'data-slot': 'chart-plot', style: { position: 'relative', width: '100%', minWidth: 0 },
    children: [reactive(graphic), reactive(tooltip)],
  })
}

export function ChartPlot(props: ChartPlotProps): JSX.Element {
  const generated = useId()
  const id = untrack(() => 'chart-gradient-' + generated().replace(/[^a-z0-9_-]/gi, '-'))
  // Set up a single owner for the interaction. The graphic and tooltip track
  // live props themselves, also when this source is compiled in a consumer.
  return untrack(() => makeChart(props, id))
}
