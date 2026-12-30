import { createSignal } from 'fict/advanced'
import {
  ChartContainer, ChartLegend, ChartPlot, ChartTooltip, ChartTooltipContent, type ChartConfig,
} from '@/components/ui/chart'

const config = {
  web: { label: 'Desktop', theme: { light: '#ff1111', dark: '#11ffff' } },
  app: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig

export default function ChartFixture() {
  const theme = createSignal(false)
  const cursor = createSignal(false)
  const axes = createSignal(true)
  const data = createSignal([{ label: 'April', web: 12, app: 22 }, { label: 'May', web: 25, app: 37 }])
  return (
    <div class={theme() ? 'dark' : ''}>
      <button onClick={() => theme(!theme())}>Theme</button>
      <button onClick={() => cursor(!cursor())}>Cursor</button>
      <button onClick={() => axes(!axes())}>Axes</button>
      <button onClick={() => data([{ label: 'June', web: 30, app: 25 }])}>Refresh</button>
      <ChartContainer id="access" config={config}>
        <ChartPlot type="bar" data={data} axes={axes()} label="Visits" />
        <ChartLegend />
        <ChartTooltip defaultIndex={1} cursor={cursor()} content={<ChartTooltipContent indicator="line" labelClassName="chart-heading" />} />
      </ChartContainer>
      <ChartContainer id="other" config={{ web: { color: 'red;}body{display:none;' } }}>
        <ChartPlot type="line" data={data} label="Example" dots tooltip />
      </ChartContainer>
    </div>
  )
}
