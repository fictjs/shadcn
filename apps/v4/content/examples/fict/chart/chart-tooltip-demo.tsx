import { ChartTooltipContent } from '@/components/ui/chart'

export default function ChartTooltipDemoExample() {
  const items = [
    { label: 'Desktop', value: 186, color: '#2563eb' },
    { label: 'Mobile', value: 80, color: '#60a5fa' },
  ]
  return (
    <div class="grid gap-6 sm:grid-cols-2">
      <div class="grid gap-3">
        <h3 class="text-sm font-medium">Label and indicators</h3>
        <ChartTooltipContent label="Page views" items={items} />
      </div>
      <div class="grid gap-3">
        <h3 class="text-sm font-medium">Lines without a label</h3>
        <ChartTooltipContent items={items} indicator="line" hideLabel />
      </div>
      <div class="grid gap-3">
        <h3 class="text-sm font-medium">Dashed indicators</h3>
        <ChartTooltipContent label="Page views" items={items} indicator="dashed" />
      </div>
      <div class="grid gap-3">
        <h3 class="text-sm font-medium">Values only</h3>
        <ChartTooltipContent items={items} hideIndicator hideLabel />
      </div>
    </div>
  )
}
