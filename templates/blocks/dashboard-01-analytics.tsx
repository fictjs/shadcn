import { createEffect } from 'fict'
import { createSignal } from 'fict/advanced'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartPlot } from '@/components/ui/chart'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useIsMobile } from '@/lib/hooks/use-mobile'
import { TrendingDownIcon, TrendingUpIcon } from '@/lib/example-icons'
import { chart, dashboardStats, visitorChartData } from './dashboard-01-data'

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const visits = visitorChartData.map(row => ({ ...row, label: day.format(new Date(row.date)) }))
const periods = [
  { value: '90d', label: 'Last 3 months' },
  { value: '30d', label: 'Last 30 days' },
  { value: '7d', label: 'Last 7 days' },
]

export function Analytics() {
  const mobile = useIsMobile()
  const period = createSignal('90d')
  createEffect(() => {
    if (mobile()) period('7d')
  })
  function changePeriod(range: string) {
    if (range) period(range)
  }
  // Include both endpoints of the chosen range ending on June 30.
  const visible = () => visits.slice(-(Number.parseInt(period(), 10) + 1))
  const total = () => visible().reduce((sum, row) => sum + row.desktop + row.mobile, 0).toLocaleString('en-US')
  return (
    <div class="grid min-w-0 gap-4">
      <section aria-label="Key metrics" class="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {dashboardStats.map(metric => {
          const Trend = metric.delta.startsWith('-') ? TrendingDownIcon : TrendingUpIcon
          return (
            <Card key={metric.label} class="@container/card bg-linear-to-t from-primary/5 to-card shadow-xs">
              <CardHeader>
                <CardDescription>{metric.label}</CardDescription>
                <CardTitle class="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{metric.value}</CardTitle>
                <CardAction>
                  <Badge variant="outline"><Trend class="size-3" />{metric.delta}</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter class="flex-col items-start gap-1.5 text-sm">
                <div class="flex items-center gap-2 font-medium">{metric.trend} <Trend class="size-4 shrink-0" /></div>
                <div class="text-muted-foreground">{metric.detail}</div>
              </CardFooter>
            </Card>
          )
        })}
      </section>
      <Card class="@container/card">
        <CardHeader class="flex flex-wrap justify-between gap-3">
          <div>
            <CardTitle>Total Visitors</CardTitle>
            <CardDescription>{total()} visits · {periods.find(item => item.value === period())?.label}</CardDescription>
          </div>
          <ToggleGroup type="single" aria-label="Chart period" variant="outline" spacing={0}
            class="hidden @[767px]/card:flex" value={period} onValueChange={changePeriod}>
            {periods.map(item => <ToggleGroupItem key={item.value} value={item.value}>{item.label}</ToggleGroupItem>)}
          </ToggleGroup>
          <Select value={period} onValueChange={changePeriod}>
            <SelectTrigger aria-label="Chart period" class="w-40 @[767px]/card:hidden" size="sm"><SelectValue /></SelectTrigger>
            <SelectContent align="end">
              {periods.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent class="px-2 pt-4 sm:px-6">
          <ChartContainer class="border-0 p-0" config={chart}>
            <ChartPlot type="area" label="Visitors by device" class="text-primary" responsive width={800} height={250}
              data={visible} axes="x" curve="natural" gradient stacked tooltip />
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
