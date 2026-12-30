import { visitorChartData } from '../../../templates/blocks/dashboard-01-data'
import { cards, data } from './chart-content.json'

type ChartRow = Record<string, string | number>
type Series = { label: string; color?: string; icon?: string }

export type ChartRecipe = {
  title: string
  subtitle: string
  footer?: string
  legend?: boolean
  axes?: string
  grid?: boolean
  curve?: string
  gradient?: boolean
  dotIcon?: string
  stacked?: boolean | string
  tooltip?: boolean
  data: string
  series: string[]
  config: Record<string, Series>
}

export const recipes: Record<string, ChartRecipe> = cards
const datasets: Record<string, readonly ChartRow[]> = data

// Generate self-contained examples with stable labels regardless of the machine
// running the CLI. Keep the full date for tooltips and shorten only axis ticks.
export function chartRows(recipe: ChartRecipe, year: boolean) {
  const daily = recipe.data === 'daily'
  const rows: readonly ChartRow[] = daily ? visitorChartData.map(row => ({ ...row })) : datasets[recipe.data]
  const formatter = daily
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: year ? 'numeric' : undefined, timeZone: 'UTC' })
    : undefined
  const entries = rows.map(row => {
    const category = String(row.month ?? row.browser ?? row.date)
    const label = formatter?.format(new Date(category)) ?? category[0].toUpperCase() + category.slice(1)
    const values = recipe.series.map(key => {
      if (typeof row[key] !== 'number') throw new Error('Missing ' + key + ' in ' + recipe.data)
      return key + ': ' + row[key]
    })
    const fill = recipe.data === 'bar-negative'
      ? Number(row.visitors) < 0 ? 'var(--chart-2)' : 'var(--chart-1)'
      : row.fill
    return `  { label: ${JSON.stringify(label)}, ${values.join(', ')}${fill ? ', fill: ' + JSON.stringify(fill) : ''} },`
  })
  return '[\n' + entries.join('\n') + '\n]'
}

export function chartIcons(recipe: ChartRecipe) {
  const icons = new Set<string>()
  if (recipe.footer) icons.add('TrendingUpIcon')
  if (recipe.dotIcon) icons.add(recipe.dotIcon)
  for (const entry of Object.values(recipe.config)) if (entry.icon) icons.add(entry.icon + 'Icon')
  return [...icons]
}

export function chartConfig(recipe: ChartRecipe) {
  return recipe.series.map((key, index) => {
    const { label, color, icon } = recipe.config[key]
    const glyph = icon ? `, icon: () => <${icon}Icon class="size-3.5" />` : ''
    return `  ${key}: { label: '${label}', color: '${color ?? 'var(--chart-' + (index + 1) + ')'}'${glyph} },`
  }).join('\n')
}
