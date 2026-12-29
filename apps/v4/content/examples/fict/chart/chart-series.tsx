import { ChartContainer, ChartLegend, ChartPlot, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'

const config = {
  desktop: { label: 'Desktop', theme: { light: '#2563eb', dark: '#93c5fd' } },
  mobile: { label: 'Mobile', color: '#0d9488' },
} satisfies ChartConfig

const data = [
  { label: 'Mon', desktop: 92, mobile: 50 },
  { label: 'Tue', desktop: 65, mobile: 68 },
  { label: 'Wed', desktop: 114, mobile: 53 },
  { label: 'Thu', desktop: 104, mobile: 74 },
  { label: 'Fri', desktop: 145, mobile: 81 },
]

export default function ChartSeriesDemo() {
  return (
    <ChartContainer config={config} class="max-w-xl">
      <ChartPlot type="area" data={data} gradient dots label="Visitors by device" />
      <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
      <ChartLegend />
    </ChartContainer>
  )
}
