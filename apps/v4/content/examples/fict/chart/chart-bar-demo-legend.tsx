import { ChartContainer, ChartPlot, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from '@/components/ui/chart'

const config = {
  desktop: { label: 'Desktop', color: '#2563eb' },
  mobile: { label: 'Mobile', color: '#60a5fa' },
} satisfies ChartConfig

const data = [
  { label: 'Jan', desktop: 186, mobile: 80 },
  { label: 'Feb', desktop: 305, mobile: 200 },
  { label: 'Mar', desktop: 237, mobile: 120 },
  { label: 'Apr', desktop: 73, mobile: 190 },
  { label: 'May', desktop: 209, mobile: 130 },
  { label: 'Jun', desktop: 214, mobile: 140 },
]

export default function ChartBarDemoLegendExample() {
  return (
    <ChartContainer config={config} class="w-full max-w-lg">
      <ChartPlot type="bar" data={data} label="Monthly visits" grid={true} axes={true} />
      <ChartTooltip content={<ChartTooltipContent />} />
      <ChartLegend content={<ChartLegendContent />} />
    </ChartContainer>
  )
}
