import { visitorChartData } from '../../../templates/blocks/dashboard-01-data'
import type { TemplateContext } from '../types'
import { chartConfig, chartRows, recipes } from './chart-data'

// Each installed block is a standalone example. Keep unused variants, imports,
// data and controls out of the generated consumer code.
const plots: Record<string, Record<string, string>> = {
  area: {
    axes: 'axes dots', default: 'axes={false} curve="smooth"', gradient: 'gradient',
    icons: 'gradient stacked', interactive: 'axes="x" gradient stacked series={[{ key: "mobile" }, { key: "desktop" }]}', legend: 'stacked',
    linear: 'curve="linear"', 'stacked-expand': 'stacked="expand"', stacked: 'stacked', step: 'curve="step"',
  },
  bar: {
    active: 'activeIndex={2} colorByDatum', default: 'rounded={6}', horizontal: 'horizontal',
    interactive: 'axes="x" rounded={0}', 'label-custom': 'horizontal axes={false} labels={formatLabel}',
    label: 'labels', mixed: 'horizontal colorByDatum', multiple: '', negative: 'colorByDatum labels', stacked: 'stacked',
  },
  line: {
    default: 'curve="smooth"', 'dots-colors': 'dots="color"', 'dots-custom': 'dots="square"',
    dots: 'dots', interactive: 'axes="x"', 'label-custom': 'dots labels={formatLabel}',
    label: 'dots labels', linear: 'curve="linear"', multiple: '', step: 'curve="step"',
  },
  pie: {
    'donut-active': 'innerRadius={62} activeIndex={0}',
    'donut-text': 'innerRadius={65} centerText={total} centerLabel="Visitors"',
    donut: 'innerRadius={58}', interactive: 'innerRadius={58} activeIndex={selected()} onSelect={selectSlice} centerText={String(data[selected()].desktop)} centerLabel="Visitors"',
    'label-custom': 'labels={formatLabel}', 'label-list': 'labels={formatLabel} innerRadius={40}',
    label: 'labels', legend: '', 'separator-none': 'separator={0}', simple: '', stacked: 'stacked series={[{ key: "mobile" }, { key: "desktop" }]}',
  },
  radar: {
    default: 'grid="polygon"', dots: 'dots', 'grid-circle-fill': 'grid="circle" gridFill',
    'grid-circle-no-lines': 'grid="circle" spokes={false}', 'grid-circle': 'grid="circle"',
    'grid-custom': 'gridLevels={6} spokes={false}', 'grid-fill': 'gridFill', 'grid-none': 'grid={false}',
    icons: 'dots', 'label-custom': 'labels={formatLabel}', legend: 'gridFill dots', 'lines-only': 'linesOnly',
    multiple: '', radius: 'innerRadius={32} outerRadius={95}',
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
  advanced: 'indicator="dashed" labelFormatter={formatTotal} formatter={formatValue}',
  formatter: 'formatter={formatValue}',
  'indicator-line': 'indicator="line"',
  'indicator-none': 'hideIndicator',
  'label-custom': 'label="Sessions" labelClass="text-primary"',
  'label-formatter': 'labelFormatter={formatTotal}',
  'label-none': 'hideLabel',
}

// Each recipe can be installed alone. Emit stable day labels so the same
// April–June series renders identically across server and browser time zones.
function daily(includeYear: boolean) {
  const formatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: includeYear ? 'numeric' : undefined, timeZone: 'UTC' })
  const rows = visitorChartData.map(({ date, desktop, mobile }) =>
    `  { label: '${formatter.format(new Date(date))}', desktop: ${desktop}, mobile: ${mobile} },`)
  return '[\n' + rows.join('\n') + '\n]'
}

const monthly = `[
  { label: 'Jan', desktop: 186, mobile: 80 },
  { label: 'Feb', desktop: 305, mobile: 200 },
  { label: 'Mar', desktop: 237, mobile: 120 },
  { label: 'Apr', desktop: 73, mobile: 190 },
  { label: 'May', desktop: 209, mobile: 130 },
  { label: 'Jun', desktop: 214, mobile: 140 },
]`
const browsers = `[
  { label: 'Chrome', desktop: 275, mobile: 140, fill: 'var(--chart-1)' },
  { label: 'Safari', desktop: 200, mobile: 165, fill: 'var(--chart-2)' },
  { label: 'Firefox', desktop: 187, mobile: 72, fill: 'var(--chart-3)' },
  { label: 'Edge', desktop: 173, mobile: 91, fill: 'var(--chart-4)' },
  { label: 'Other', desktop: 90, mobile: 53, fill: 'var(--chart-5)' },
]`
const signed = `[
  { label: 'Jan', desktop: 186, fill: 'var(--chart-1)' },
  { label: 'Feb', desktop: 305, fill: 'var(--chart-1)' },
  { label: 'Mar', desktop: -237, fill: 'var(--chart-2)' },
  { label: 'Apr', desktop: 73, fill: 'var(--chart-1)' },
  { label: 'May', desktop: -209, fill: 'var(--chart-2)' },
  { label: 'Jun', desktop: 214, fill: 'var(--chart-1)' },
]`

function controls(kind: string) {
  if (kind === 'pie') return {
    state: `  const selected = createSignal(0)
  const selectSlice = (datum: ChartDatum) => selected(datum.index)
`,
    input: `
        <select aria-label="Month" class="mt-2 rounded-md border bg-background px-3 py-2 text-sm" value={data[selected()].label.toLowerCase()} onChange={(event: Event) => selected((event.currentTarget as HTMLSelectElement).selectedIndex)}>
          {data.map(row => <option key={row.label} value={row.label.toLowerCase()}>{row.label}</option>)}
        </select>`,
  }
  if (kind === 'area') return {
    state: `  const range = createSignal('90d')
  // Include both endpoints of the range ending on June 30.
  const visible = () => data.slice(-(Number.parseInt(range(), 10) + 1))
`,
    input: `
        <select aria-label="Period" class="mt-2 rounded-md border bg-background px-3 py-2 text-sm" value={range()} onChange={(event: Event) => range((event.currentTarget as HTMLSelectElement).value)}>
          <option value="90d">Last 3 months</option>
          <option value="30d">Last 30 days</option>
          <option value="7d">Last 7 days</option>
        </select>`,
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
  const options = plots[kind]?.[variant]
  if (options === undefined) throw new Error('Unknown chart block ' + name)
  const hint = kind === 'tooltip'
  const plot = hint ? 'bar' : kind
  const icons = variant === 'icons'
  const interactive = variant === 'interactive'
  const byDevice = interactive && ['bar', 'line'].includes(kind)
  const byPeriod = interactive && kind === 'area'
  const donuts = kind === 'pie'
  const polar = donuts || kind === 'radial'
  const byBrowser = variant === 'mixed' || variant === 'active' || variant === 'dots-colors'
  const dual = hint || icons || variant.startsWith('stacked') || ['multiple', 'legend', 'lines-only'].includes(variant) && !donuts || byDevice || byPeriod
  const recipe = recipes[name]
  const legend = polar ? recipe.legend : !hint && (icons || ['legend', 'stacked', 'stacked-expand'].includes(variant) || byPeriod)
  const data = polar ? chartRows(recipe, false) : byPeriod || byDevice ? daily(byDevice) : variant === 'negative' ? signed : byBrowser ? browsers : monthly
  const { title, subtitle } = recipe
  const { input, state } = interactive ? controls(kind) : { input: '', state: '' }
  const helpers = []
  const imports = ['ChartContainer', 'ChartPlot', 'type ChartConfig']
  if (legend) imports.push('ChartLegend')
  if (byDevice) helpers.push("const formatDay = (label: string) => label.split(',')[0]")
  if (options.includes('formatLabel')) {
    imports.push('type ChartDatum')
    const label = variant === 'label-list' || kind === 'radial' ? 'datum.label' : "datum.label + ' · ' + value"
    helpers.push(`const formatLabel = (value: number, datum: ChartDatum) => ${label}`)
  }
  if (options.includes('total')) {
    const sum = recipe.series.map(key => 'row.' + key).join(' + ')
    helpers.push(`const total = data.reduce((sum, row) => sum + ${sum}, 0).toLocaleString('en-US')`)
  }
  if (donuts && interactive) imports.push('type ChartDatum')
  const tooltipProps = tooltips[variant] ?? ''
  if (hint) {
    imports.push('ChartTooltip', 'ChartTooltipContent')
    if (tooltipProps.includes('formatTotal')) helpers.push(`function formatTotal(label: unknown, rows: readonly { value?: string | number }[]) {
  return String(label) + ' · ' + rows.reduce((sum, row) => sum + Number(row.value), 0) + ' visits'
}`)
    if (tooltipProps.includes('formatValue')) helpers.push(`function formatValue(value: string | number, name: string | number) {
  return <span key={name} class="flex justify-between gap-4">{name} <strong>{value} visits</strong></span>
}`)
  }
  const mobile = dual ? `
  mobile: { label: 'Mobile', color: 'var(--chart-2)'${icons ? ', icon: () => <span aria-hidden="true">▯</span>' : ''} },` : ''
  const config = polar ? chartConfig(recipe) : `  desktop: { label: '${dual ? 'Desktop' : 'Visitors'}', color: 'var(--chart-1)'${icons ? ', icon: () => <span aria-hidden="true">▣</span>' : ''} },${mobile}`
  const details = hint ? `
          <ChartTooltip content={<ChartTooltipContent${tooltipProps ? ' ' + tooltipProps : ''} />} />` : ''
  const legendItems = donuts && !dual ? ' items={data.map(row => ({ label: row.label, color: row.fill }))}' : ''
  const series = byDevice ? ' series={[{ key: metric() }]} tickFormatter={formatDay}' : ''
  return `${interactive ? "import { createSignal } from 'fict/advanced'\n" : ''}import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '${context.uiImport('card')}'
import { ${imports.join(', ')} } from '${context.uiImport('chart')}'

const data = ${data}
const config = {
${config}
} satisfies ChartConfig
${helpers.length ? '\n' + helpers.join('\n\n') + '\n' : ''}
export function ${functionName}() {
${state}  return (
    <Card class="w-full">
      <CardHeader>
        <CardTitle>${title}</CardTitle>
        <CardDescription>${subtitle}</CardDescription>${input}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} class="border-0 p-0">
          <ChartPlot type="${plot}" label="${title}" data={${byPeriod ? 'visible' : 'data'}}${series}${options ? ' ' + options : ''}${hint || !recipe.tooltip ? '' : ' tooltip'} />${details}${legend ? '\n          <ChartLegend' + legendItems + ' />' : ''}
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
`
}
