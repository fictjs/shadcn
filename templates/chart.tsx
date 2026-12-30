import { createContext, onDestroy, untrack, useContext, type FictNode, type JSX } from 'fict'
import { useId } from '@fictjs/id'
import { ChartPlot as Plot, createChartInteraction, type ChartDatum, type ChartPlotProps, type ChartSeries } from '@/lib/charts'
import { cn } from '@/lib/cn'

export type { ChartDatum, ChartDotProps, ChartKind, ChartPlotProps, ChartSeries } from '@/lib/charts'

export type ChartConfig = Record<string, {
  label?: FictNode
  icon?: () => JSX.Element
} & (
  | { color?: string; theme?: never }
  | { color?: never; theme: { light: string; dark: string } }
)>

export interface ChartPoint {
  label: string
  value: number
  secondaryValue?: number
}

export interface ChartLegendItem {
  label: string
  colorClass?: string
  color?: string
}

type DivProps = JSX.IntrinsicElements['div']
type ContainerProps = DivProps & {
  config?: ChartConfig
  initialDimension?: { width: number; height: number }
}

type PayloadItem = {
  dataKey?: string | number
  name?: string | number
  type?: string
  color?: string
  colorClass?: string
  value?: number | string
  payload?: Record<string, unknown>
}

function createChart(props: ContainerProps) {
  const interaction = createChartInteraction()
  return {
    interaction,
    active: interaction.active,
    config: () => props.config ?? {},
    width: () => props.initialDimension?.width,
    height: () => props.initialDimension?.height,
  }
}

const ChartContext = createContext<ReturnType<typeof createChart> | null>(null)

const cleanId = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, '-')
const variable = (key: string) => '--color-' + cleanId(key)

// Limit interpolation to CSS colour tokens. Never place selectors or arbitrary
// CSS declarations from chart data into the page.
function colorValue(value?: string) {
  if (!value || !/^[a-zA-Z0-9#.%\s(),+*/_-]+$/.test(value) || /url\s*\(|\/\*/i.test(value)) return undefined
  return value
}

function themeCSS(id: string, config: ChartConfig) {
  return (['light', 'dark'] as const).map(mode => {
    const declarations = Object.entries(config).map(([key, entry]) => {
      const value = colorValue(entry.theme?.[mode] ?? entry.color)
      return value ? variable(key) + ':' + value + ';' : ''
    }).join('')
    if (!declarations) return ''
    const selector = '[data-chart="' + cleanId(id) + '"]'
    return (mode === 'dark' ? '.dark ' : '') + selector + '{' + declarations + '}'
  }).join('\n')
}

export function ChartStyle(props: { id: string; config: ChartConfig }) {
  const css = () => themeCSS(props.id, props.config)
  return css().trim() ? <style data-slot='chart-style'>{css()}</style> : null
}

export function ChartContainer(props: ContainerProps) {
  const { id, class: classProp, className = classProp, children, config, initialDimension, ...rest } = props
  const generated = useId()
  const chartId = untrack(() => 'chart-' + cleanId(id ?? generated()))
  const context = untrack(() => createChart(props))
  return (
    <ChartContext.Provider value={context}>
      <div
        id={id}
        data-slot='chart'
        data-chart={chartId}
        class={cn('relative min-w-0 rounded-lg border bg-card p-4 text-card-foreground', className)}
        {...rest}
      >
        {config ? <ChartStyle id={chartId} config={config} /> : null}
        {children}
      </div>
    </ChartContext.Provider>
  )
}

function itemConfig(config: ChartConfig, item: PayloadItem, nameKey?: string) {
  const key = String(nameKey ?? item.dataKey ?? item.name ?? 'value')
  const nested = item.payload?.[key]
  const id = typeof nested === 'string' && Object.hasOwn(config, nested) ? nested : key
  return { key: id, entry: Object.hasOwn(config, id) ? config[id] : undefined }
}

function configuredSeries(series: readonly ChartSeries[] | undefined, config: ChartConfig) {
  const keys = Object.keys(config)
  const values: readonly ChartSeries[] = series ?? keys.map(key => ({ key }))
  return values.map(item => {
    const entry = config[item.key]
    const label = item.label ?? (typeof entry?.label === 'string' ? entry.label : item.key)
    const color = item.color ?? (entry?.color || entry?.theme ? 'var(' + variable(item.key) + ')' : undefined)
    return { ...item, label, color }
  })
}

function toPayload(datum: ChartDatum | null | undefined): PayloadItem[] {
  return datum?.values.map(item => ({
    name: item.name, dataKey: item.key, value: item.value, color: item.color,
    payload: datum.row as Record<string, unknown>,
  })) ?? []
}

export function ChartPlot(props: ChartPlotProps) {
  const context = useContext(ChartContext)
  const { interaction, series, tooltip, width, height, ...rest } = props
  const details = (datum: ChartDatum) => <ChartTooltipContent label={datum.label} payload={toPayload(datum)} />
  return (
    <Plot
      {...rest}
      width={width ?? context?.width()}
      height={height ?? context?.height()}
      series={configuredSeries(series, context?.config() ?? {})}
      interaction={interaction ?? context?.interaction}
      tooltip={tooltip === true ? details : tooltip}
    />
  )
}

type SparklineProps = {
  data: ChartPoint[] | (() => ChartPoint[])
  class?: string
  className?: string
  dir?: 'ltr' | 'rtl'
  showGrid?: boolean
  showAxis?: ChartPlotProps['axes']
  label?: ChartPlotProps['label']
  tickFormatter?: ChartPlotProps['tickFormatter']
  showTooltip?: boolean
  primaryLabel?: string
  secondaryLabel?: string
}

export function BarSparkline(props: SparklineProps) {
  const series = () => {
    const data = typeof props.data === 'function' ? props.data() : props.data
    const primary = { key: 'value', label: props.primaryLabel ?? 'Value' }
    const secondary = { key: 'secondaryValue', label: props.secondaryLabel ?? 'Secondary' }
    return data.some(point => point.secondaryValue !== undefined) ? [primary, secondary] : [primary]
  }
  return (
    <div data-slot='bar-sparkline' class={cn('relative w-full', props.className ?? props.class)} dir={props.dir}>
      <ChartPlot type='bar' label={props.label} series={series()} data={props.data}
        reversed={props.dir === 'rtl'} grid={!!props.showGrid} axes={props.showAxis ?? false} tickFormatter={props.tickFormatter} tooltip={props.showTooltip} />
    </div>
  )
}

type LegendProps = DivProps & {
  items?: readonly ChartLegendItem[]
  payload?: readonly PayloadItem[]
  nameKey?: string
  hideIcon?: boolean
  verticalAlign?: 'top' | 'middle' | 'bottom'
}

function legendItem(config: ChartConfig, item: PayloadItem, index: number, nameKey?: string, hideIcon?: boolean) {
  const { key, entry } = itemConfig(config, item, nameKey)
  const Icon = entry?.icon
  const fill = item.color ?? (entry?.color || entry?.theme ? 'var(' + variable(key) + ')' : undefined)
  return (
    <span key={key + index} class='inline-flex items-center gap-2'>
      {Icon && !hideIcon ? <Icon /> : <span aria-hidden='true' class={cn('size-2.5 rounded-sm bg-primary', item.colorClass)} style={{ backgroundColor: fill }} />}
      {entry?.label ?? item.name ?? item.value ?? key}
    </span>
  )
}

export function ChartLegendContent(props: LegendProps) {
  const context = useContext(ChartContext)
  const { class: classProp, className = classProp, children, items, payload, nameKey, hideIcon, verticalAlign, ...rest } = props
  const config = () => context?.config() ?? {}
  const entries = (): readonly PayloadItem[] => items?.map(item => ({ ...item, name: item.label })) ??
    payload ?? Object.keys(config()).map(key => ({ dataKey: key }))
  return (
    <div
      data-slot='chart-legend-content'
      class={cn('flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground', verticalAlign === 'top' ? 'pb-4' : 'pt-4', className)}
      {...rest}
    >
      {children ?? entries().filter(item => item.type !== 'none').map((item, i) => legendItem(config(), item, i, nameKey, hideIcon))}
    </div>
  )
}

export function ChartLegend(props: LegendProps & { content?: FictNode | ((props: LegendProps) => FictNode) }) {
  const { content, ...rest } = props
  return <>{typeof content === 'function' ? content(rest) : content ?? <ChartLegendContent {...rest} />}</>
}

type TooltipProps = Omit<DivProps, 'color'> & {
  label?: string | number
  items?: readonly (ChartLegendItem & { value: string | number })[]
  payload?: readonly PayloadItem[]
  active?: boolean
  indicator?: 'dot' | 'line' | 'dashed'
  nameKey?: string
  labelKey?: string
  color?: string
  hideLabel?: boolean
  hideIndicator?: boolean
  labelClass?: string
  labelClassName?: string
  labelFormatter?: (label: FictNode, payload: readonly PayloadItem[]) => FictNode
  formatter?: (value: string | number, name: string | number, item: PayloadItem, index: number, payload?: Record<string, unknown>) => FictNode
}

function tooltipItem(config: ChartConfig, props: TooltipProps, item: PayloadItem, index: number) {
  const { key, entry } = itemConfig(config, item, props.nameKey)
  const Icon = entry?.icon
  const fill = props.color ?? item.color ?? 'var(' + variable(key) + ', currentColor)'
  const indicator = props.indicator ?? 'dot'
  const name = item.name ?? key
  if (props.formatter && item.value !== undefined) return props.formatter(item.value, name, item, index, item.payload)
  return (
    <div key={key + index} class='flex items-center justify-between gap-4'>
      <span class='inline-flex items-center gap-2 text-muted-foreground'>
        {Icon ? <Icon /> : !props.hideIndicator ? (
          <i
            aria-hidden='true'
            data-indicator={indicator}
            class={cn('shrink-0 rounded-xs', indicator === 'dot' ? 'size-2.5' : 'h-4 w-1', indicator === 'dashed' && 'border-s-2 border-dashed', item.colorClass)}
            style={indicator === 'dashed' ? { borderColor: fill } : { backgroundColor: fill }}
          />
        ) : null}
        {entry?.label ?? name}
      </span>
      <span class='font-mono font-medium tabular-nums'>{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</span>
    </div>
  )
}

export function ChartTooltipContent(props: TooltipProps) {
  const context = useContext(ChartContext)
  const {
    class: classProp, className = classProp, children, label, items, payload, active, indicator, nameKey, labelKey, hideLabel,
    hideIndicator, labelClass, labelClassName, labelFormatter, formatter, color, ...rest
  } = props
  const config = () => context?.config() ?? {}
  const rows = (): readonly PayloadItem[] => items?.map(item => ({ ...item, name: item.label })) ?? payload ?? toPayload(context?.active())
  const title = () => {
    const first = rows()[0]
    const key = labelKey ?? (typeof label === 'string' ? label : undefined)
    const value = (key && config()[key]?.label) ?? label ?? context?.active()?.label ?? (first && itemConfig(config(), first, key).entry?.label)
    return labelFormatter ? labelFormatter(value, rows()) : value
  }
  return active !== false && (children || rows().length) ? (
    <div role='tooltip' data-slot='chart-tooltip-content' class={cn('grid min-w-32', 'cn-chart-tooltip gap-1.5 rounded-lg border bg-background px-3 py-2 text-xs shadow-xl', className)} {...rest}>
      {!hideLabel && title() ? <strong class={cn(labelClassName, labelClass)}>{title()}</strong> : null}
      {children ?? rows().filter(item => item.type !== 'none').map((item, index) => tooltipItem(config(), props, item, index))}
    </div>
  ) : null
}

export function ChartTooltip(props: TooltipProps & {
  cursor?: boolean
  defaultIndex?: number
  content?: FictNode | ((props: TooltipProps) => FictNode)
}) {
  const context = useContext(ChartContext)
  const { content, cursor, defaultIndex, ...rest } = props
  if (context) onDestroy(untrack(() => context.interaction.tooltip(props)))
  const current = () => context?.active()
  const visible = () => props.active ?? !!(current() || props.payload?.length || props.items?.length)
  const options = () => ({ ...rest, active: visible(), label: props.label ?? current()?.label, payload: props.payload ?? toPayload(current()) })
  return visible() ? (
    <div data-slot='chart-tooltip' class='pointer-events-none absolute end-4 top-4 z-10'>
      {typeof content === 'function' ? content(options()) : content ?? <ChartTooltipContent {...rest} />}
    </div>
  ) : null
}
