import type { TemplateContext } from '../types'
import { chartConfig, chartIcons, chartRows, recipes } from './chart-data'

// Each installed block is a standalone example. Keep unused variants, imports,
// data and controls out of the generated consumer code.
const plots: Record<string, Record<string, string>> = {
  bar: {
    active: 'activeIndex={2} colorByDatum rounded={8}', default: 'rounded={8}', horizontal: 'horizontal rounded={5}',
    interactive: 'rounded={0}', 'label-custom': 'horizontal rounded={4} insideLabels labels',
    label: 'labels rounded={8}', mixed: 'horizontal rounded={5} colorByDatum', multiple: 'rounded={4}',
    negative: 'colorByDatum rounded={0} labels={formatLabel}', stacked: 'stacked rounded={4}',
  },
  line: {
    'dots-colors': 'dots="color"', dots: 'dots',
    'label-custom': 'dots labels={formatLabel}', label: 'dots labels',
  },
  pie: {
    'donut-active': 'innerRadius={62} activeIndex={0}',
    'donut-text': 'innerRadius={65} centerText={total} centerLabel="Visitors"',
    donut: 'innerRadius={58}', interactive: 'innerRadius={58} activeIndex={selected()} onSelect={selectSlice} centerText={String(data[selected()].desktop)} centerLabel="Visitors"',
    'label-custom': 'labels', 'label-list': 'insideLabels',
    label: 'labels labelLines', legend: '', 'separator-none': 'separator={0}', simple: '', stacked: 'stacked series={[{ key: "mobile" }, { key: "desktop" }]}',
  },
  radar: {
    default: 'grid="polygon"', dots: 'dots', 'grid-circle-fill': 'grid="circle" gridFill',
    'grid-circle-no-lines': 'grid="circle" spokes={false} dots', 'grid-circle': 'grid="circle" dots',
    'grid-custom': 'gridLevels={1} outerRadius={90} spokes={false}', 'grid-fill': 'gridFill', 'grid-none': 'grid={false} dots',
    icons: '', 'label-custom': 'labels={formatLabel}', legend: '', 'lines-only': 'linesOnly spokes={false}',
    multiple: '', radius: 'axes={false} radiusAxisAngle={30}',
  },
  radial: {
    grid: 'grid="circle" innerRadius={30} outerRadius={100} startAngle={90} endAngle={-270}',
    label: 'labels={formatLabel} innerRadius={30} outerRadius={110} startAngle={180} endAngle={-180}',
    shape: 'innerRadius={65} outerRadius={95} startAngle={90} endAngle={-10} grid="circle" gridFill centerText={total} centerLabel="Visitors"',
    simple: 'innerRadius={30} outerRadius={110} startAngle={90} endAngle={-270}',
    stacked: 'stacked startAngle={90} endAngle={-90} innerRadius={80} outerRadius={110} rounded={5} centerText={total} centerLabel="Visitors"',
    text: 'innerRadius={80} outerRadius={90} startAngle={90} endAngle={-160} grid="circle" gridFill rounded={10} centerText={total} centerLabel="Visitors"',
  },
  tooltip: {
    advanced: 'stacked', default: 'stacked', formatter: 'stacked', icons: 'stacked',
    'indicator-line': 'stacked', 'indicator-none': 'stacked', 'label-custom': 'stacked',
    'label-formatter': 'stacked', 'label-none': 'stacked',
  },
}

const tooltips: Record<string, string> = {
  advanced: 'hideLabel formatter={formatCalories}',
  formatter: 'hideLabel formatter={formatCalories}',
  icons: 'hideLabel',
  'indicator-line': 'indicator="line"',
  'indicator-none': 'hideIndicator',
  'label-custom': 'labelKey="activities" indicator="line"',
  'label-formatter': 'labelFormatter={formatDate}',
  'label-none': 'hideIndicator hideLabel',
}

export function chartHasSelect(name: string) {
  return name === 'chart-pie-interactive' || name === 'chart-area-interactive'
}

function controls(kind: string) {
  if (kind === 'pie') return {
    state: `  const selected = createSignal(0)
  const month = () => data[selected()].label.toLowerCase()
  const selectSlice = (datum: ChartDatum) => selected(datum.index)
  function selectMonth(month: string) {
    const index = data.findIndex(row => row.label.toLowerCase() === month)
    if (index >= 0) selected(index)
  }
`,
    input: `
        <Select value={month} onValueChange={selectMonth}>
          <SelectTrigger aria-label="Month" class="w-36 rounded-lg"><SelectValue /></SelectTrigger>
          <SelectContent align="end" class="rounded-xl">
            {data.map(row => (
              <SelectItem key={row.label} value={row.label.toLowerCase()} textValue={row.label}>
                <span class="flex items-center gap-2">
                  <span aria-hidden="true" class="size-3 rounded-xs" style={{ backgroundColor: row.fill }} />
                  {row.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>`,
  }
  if (kind === 'area') return {
    state: `  const range = createSignal('90d')
  // Include both endpoints of the range ending on June 30.
  const visible = () => data.slice(-(Number.parseInt(range(), 10) + 1))
`,
    input: `
        <Select value={range} onValueChange={value => range(value)}>
          <SelectTrigger aria-label="Period" class="w-40 rounded-lg"><SelectValue /></SelectTrigger>
          <SelectContent align="end" class="rounded-xl">
            <SelectItem value="90d">Last 3 months</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
          </SelectContent>
        </Select>`,
  }
  return {
    state: `  const metric = createSignal<'desktop' | 'mobile'>('desktop')
`,
    input: `
        <div role="group" aria-label="Device" class="mt-3 flex flex-wrap gap-2">
          {(['desktop', 'mobile'] as const).map(key => (
            <button key={key} type="button" class="rounded-md border px-3 py-2 text-sm aria-pressed:bg-muted" aria-pressed={metric() === key} onClick={() => metric(key)}>
              {config[key].label} · {data.reduce((sum, row) => sum + row[key], 0).toLocaleString('en-US')}
            </button>
          ))}
        </div>`,
  }
}

export function renderChartBlock(name: string, context: TemplateContext, functionName: string) {
  const [, kind, ...parts] = name.split('-')
  const variant = parts.join('-')
  const recipe = recipes[name]
  if (!recipe) throw new Error('Unknown chart block ' + name)
  const options = [
    plots[kind]?.[variant],
    recipe.axes === 'none' ? 'axes={false}' : recipe.axes && recipe.axes !== 'xy' && `axes="${recipe.axes}"`,
    recipe.grid === false && 'grid={false}',
    recipe.dotIcon && 'dots={renderDot}',
    recipe.curve && `curve="${recipe.curve}"`,
    recipe.gradient && 'gradient',
    recipe.stacked === 'expand' ? 'stacked="expand"' : recipe.stacked && 'stacked',
  ].filter(Boolean).join(' ')
  const hint = kind === 'tooltip'
  const plot = hint ? 'bar' : kind
  const interactive = variant === 'interactive'
  const byDevice = interactive && ['bar', 'line'].includes(kind)
  const byPeriod = interactive && kind === 'area'
  const donuts = kind === 'pie'
  const { title, subtitle, legend, footer } = recipe
  const icons = chartIcons(recipe)
  const data = chartRows(recipe, byDevice)
  const { input, state } = interactive ? controls(kind) : { input: '', state: '' }
  const helpers = []
  const imports = ['ChartContainer', 'ChartPlot', 'type ChartConfig']
  if (legend) imports.push('ChartLegend')
  if (recipe.dotIcon) {
    imports.push('type ChartDotProps')
    helpers.push(`function renderDot({ cx, cy, color }: ChartDotProps) {
  return <${recipe.dotIcon} x={cx - 12} y={cy - 12} size={24} stroke={color} fill="var(--background)" />
}`)
  }
  const monthlyAxis = recipe.axes && recipe.axes !== 'none' && !interactive && !hint && !['mixed', 'active'].includes(variant)
  if (byDevice) helpers.push("const formatDay = (label: string) => label.split(',')[0]")
  if (monthlyAxis) helpers.push('const formatMonth = (label: string) => label.slice(0, 3)')
  if (options.includes('formatLabel')) {
    imports.push('type ChartDatum')
    if (kind === 'radar') {
      helpers.push("const formatLabel = (_: number, datum: ChartDatum) => datum.values.map(item => item.value).join('/') + '\\n' + datum.label")
    } else {
      helpers.push('const formatLabel = (_: number, datum: ChartDatum) => datum.label')
    }
  }
  if (options.includes('total')) {
    const sum = recipe.series.map(key => 'row.' + key).join(' + ')
    helpers.push(`const total = data.reduce((sum, row) => sum + ${sum}, 0).toLocaleString('en-US')`)
  }
  if (donuts && interactive) imports.push('type ChartDatum')
  const tooltipProps = tooltips[variant] ?? ''
  if (hint) {
    imports.push('ChartTooltip', 'ChartTooltipContent')
    helpers.push(`const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' })
const formatWeekday = (date: string) => weekday.format(new Date(date))`)
    if (variant === 'label-formatter') helpers.push(`const fullDate = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const formatDate = (date: unknown) => fullDate.format(new Date(String(date)))`)
    if (variant === 'formatter') helpers.push(`function formatCalories(value: string | number, name: string | number) {
  return <span key={name} class="flex justify-between gap-4">{name} <strong>{value} kcal</strong></span>
}`)
    if (variant === 'advanced') helpers.push(`function formatCalories(value: string | number, name: string | number, item: { color?: string; payload?: Record<string, unknown> }, index: number) {
  const total = Number(item.payload?.running) + Number(item.payload?.swimming)
  return (
    <div key={name} class="grid gap-2">
      <span class="flex items-center gap-2">
        <i aria-hidden="true" class="size-2.5 rounded-xs" style={{ backgroundColor: item.color }} />
        {name} <strong class="ms-auto">{value} kcal</strong>
      </span>
      {index === 1 ? <span class="flex justify-between border-t pt-2">Total <strong>{total} kcal</strong></span> : null}
    </div>
  )
}`)
  }
  const details = hint ? `
          <ChartTooltip content={<ChartTooltipContent${tooltipProps ? ' ' + tooltipProps : ''} />} cursor={false} defaultIndex={1} />` : ''
  const legendItems = donuts ? ' items={data.map(row => ({ label: row.label, color: row.fill }))}' : ''
  const activities = hint && variant === 'label-custom'
  const series = hint ? ' tickFormatter={formatWeekday}' + (activities ? ' series={[{ key: "running" }, { key: "swimming" }]}' : '')
    : byDevice ? ' series={[{ key: metric() }]} tickFormatter={formatDay}'
    : monthlyAxis ? ' tickFormatter={formatMonth}' : ''
  const heading = chartHasSelect(name) ? `<CardHeader class="flex flex-wrap items-center justify-between gap-2">
        <div class="grid min-w-0 gap-1">
          <CardTitle>${title}</CardTitle>
          <CardDescription>${subtitle}</CardDescription>
        </div>` : `<CardHeader>
        <CardTitle>${title}</CardTitle>
        <CardDescription>${subtitle}</CardDescription>`
  const trend = footer ? `
      <CardFooter class="flex-col items-start gap-2 text-sm">
        <div class="flex items-center gap-2 font-medium">
          Trending up by 5.2% this month <TrendingUpIcon class="size-4 shrink-0" />
        </div>
        <div class="text-muted-foreground">${footer}</div>
      </CardFooter>` : ''
  return `${interactive ? "import { createSignal } from 'fict/advanced'\n" : ''}import { Card, CardContent, CardDescription, ${footer ? 'CardFooter, ' : ''}CardHeader, CardTitle } from '${context.uiImport('card')}'
import { ${imports.join(', ')} } from '${context.uiImport('chart')}'${chartHasSelect(name) ? `
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '${context.uiImport('select')}'` : ''}${icons.length ? `
import { ${icons.join(', ')} } from '${context.aliasFor(context.config.libDir + '/example-icons')}'` : ''}

const data = ${data}
const config = {
${chartConfig(recipe)}${activities ? "\n  activities: { label: 'Activities' }," : ''}
} satisfies ChartConfig
${helpers.length ? '\n' + helpers.join('\n\n') + '\n' : ''}
export function ${functionName}() {
${state}  return (
    <Card class="w-full">
      ${heading}${input}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} class="border-0 p-0">
          <ChartPlot type="${plot}" label="${title}" data={${byPeriod ? 'visible' : 'data'}}${series}${options ? ' ' + options : ''}${hint || !recipe.tooltip ? '' : ' tooltip'} />${details}${legend ? '\n          <ChartLegend' + legendItems + ' />' : ''}
        </ChartContainer>
      </CardContent>${trend}
    </Card>
  )
}
`
}
