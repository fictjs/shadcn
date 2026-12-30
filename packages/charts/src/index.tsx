import { createEffect, createMemo, untrack, type FictNode, type JSX } from 'fict'
import { createSignal, reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { useId } from '@fictjs/id'

import { buildPlot, type ChartDatum, type LayoutOptions, type Plot } from './layout'

export { buildPlot } from './layout'
export type { ChartDatum, ChartKind, ChartSeries, LayoutOptions, Plot } from './layout'

export type ChartPlotProps = Omit<LayoutOptions, 'data'> & {
  data: readonly object[] | (() => readonly object[])
  class?: string
  className?: string
  label?: string
  empty?: FictNode
  tooltip?: boolean | ((datum: ChartDatum) => FictNode)
  onActiveChange?: (datum: ChartDatum | null) => void
  onSelect?: (datum: ChartDatum) => void
}

type Group = Plot['groups'][number]
type Mark = Plot['background'][number]

function draw(mark: Mark, index: number, id: string) {
  const gradient = mark.attrs['data-gradient']
  const fill = gradient === undefined ? mark.attrs.fill : 'url(#' + id + '-' + gradient + ')'
  return jsx(mark.type, { ...mark.attrs, fill, key: index, children: mark.text })
}

function description(datum: ChartDatum) {
  return [datum.label, ...datum.values.map(item => item.name + ' ' + item.value)].join(', ')
}

function makeChart(props: ChartPlotProps, id: string) {
  const rows = createMemo(() => typeof props.data === 'function' ? props.data() : props.data)
  const active = createSignal<Group | null>(null)

  function highlight(group: Group | null) {
    if (untrack(active) === group) return
    active(group)
    props.onActiveChange?.(group?.datum ?? null)
  }

  // Replacing SVG marks does not reliably fire blur or pointerleave. Clear
  // the shared selection too, so a sibling tooltip cannot show an old row.
  createEffect(() => {
    const data = rows()
    const group = untrack(active)
    if (group && data[group.datum.index] !== group.datum.row) untrack(() => highlight(null))
  })

  function graphic() {
    const data = rows()
    const plot = buildPlot({ ...props, data })
    const marks = (values: Mark[]) => values.map((mark, index) => draw(mark, index, id))
    const label = props.label ?? props.type + ' chart'
    if (!data.length) return jsx('div', { role: 'status', children: props.empty ?? 'No data' })
    const title = jsx('title', { children: label })
    const definitions = props.gradient ? jsx('defs', {
      children: plot.colors.map((color, index) => jsx('linearGradient', {
        id: id + '-' + index, key: index, x1: '0%', y1: '0%', x2: '0%', y2: '100%',
        children: [jsx('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': 0.65 }),
          jsx('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 0.04 })],
      })),
    }) : null

    return jsx('svg', {
      viewBox: '0 0 ' + plot.width + ' ' + plot.height,
      width: '100%', role: 'group', 'aria-label': label, 'data-chart-type': props.type,
      style: { display: 'block', maxWidth: '100%', height: 'auto', overflow: 'visible' },
      children: [
        title, definitions, ...marks(plot.background), ...marks(plot.series),
        ...plot.groups.map((group, index) => jsx('g', {
          key: group.datum.index, 'data-chart-point': group.datum.index,
          'aria-label': description(group.datum),
          role: props.onSelect ? 'button' : 'img',
          tabIndex: props.tooltip || props.onSelect || props.onActiveChange ? 0 : undefined,
          onPointerEnter: () => highlight(group),
          onPointerLeave: () => highlight(null),
          onFocus: () => highlight(group),
          onBlur: () => highlight(null),
          onClick: () => props.onSelect?.(group.datum),
          onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') highlight(null)
            else if (props.onSelect && (event.key === ' ' || event.key === 'Enter')) {
              event.preventDefault()
              props.onSelect(group.datum)
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              const delta = event.key === 'ArrowRight' ? 1 : -1
              const points = (event.currentTarget as SVGGElement).parentElement?.querySelectorAll<SVGGElement>('[data-chart-point]')
              points?.[(index + delta + points.length) % points.length]?.focus()
            }
          },
          children: marks(group.marks),
        })),
        ...marks(plot.foreground),
      ],
    })
  }

  function tooltip() {
    const group = active()
    if (!props.tooltip || !group) return null
    if (rows()[group.datum.index] !== group.datum.row) return null
    const x = group.x * 100 / (props.width || 440)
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
    class: props.className ?? props.class, 'data-slot': 'chart-plot', style: { position: 'relative', width: '100%', minWidth: 0 },
    children: [reactive(graphic), reactive(tooltip)],
  })
}

export function ChartPlot(props: ChartPlotProps): JSX.Element {
  const generated = useId()
  const id = untrack(() => 'chart-gradient-' + generated().replace(/[^a-z0-9_-]/gi, '-'))
  return makeChart(props, id)
}
