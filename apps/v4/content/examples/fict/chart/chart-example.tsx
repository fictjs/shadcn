import type { FictNode } from 'fict'
import { TrendingUp } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartPlot, type ChartConfig } from '@/components/ui/chart'
import { Example, ExampleWrapper } from '@/components/ui/example'

const months = [
  { label: 'Jan', desktop: 186, mobile: 80 },
  { label: 'Feb', desktop: 305, mobile: 200 },
  { label: 'Mar', desktop: 237, mobile: 120 },
  { label: 'Apr', desktop: 73, mobile: 190 },
  { label: 'May', desktop: 209, mobile: 130 },
  { label: 'Jun', desktop: 214, mobile: 140 },
]
const browsers = [
  { label: 'Chrome', visitors: 275 },
  { label: 'Safari', visitors: 200 },
  { label: 'Firefox', visitors: 287 },
  { label: 'Edge', visitors: 173 },
  { label: 'Other', visitors: 190 },
]
const total = browsers.reduce((sum, row) => sum + row.visitors, 0)
const devices = {
  desktop: { label: 'Desktop', color: 'var(--chart-1)' },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
} satisfies ChartConfig
const visitors = { visitors: { label: 'Visitors', color: 'var(--chart-2)' } }

function Report(props: { title: string; config: ChartConfig; children: FictNode }) {
  return (
    <Card class="w-full">
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <CardDescription>January – June 2024</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={props.config} class="border-0 p-0">{props.children}</ChartContainer>
      </CardContent>
      <CardFooter class="flex-col items-start gap-2">
        <div class="flex items-center gap-2 font-medium">
          Trending up by 5.2% this month <Icon icon={TrendingUp} class="size-4" />
        </div>
        <div class="text-muted-foreground">Showing total visitors for the last six months</div>
      </CardFooter>
    </Card>
  )
}

export default function ChartExample() {
  return (
    <ExampleWrapper>
      <Example title="Area Chart">
        <Report title="Area Chart" config={{ desktop: devices.desktop }}>
          <ChartPlot type="area" data={months} grid axes curve="smooth" tooltip />
        </Report>
      </Example>
      <Example title="Bar Chart">
        <Report title="Bar Chart – Multiple" config={devices}>
          <ChartPlot type="bar" data={months} grid axes rounded={4} tooltip />
        </Report>
      </Example>
      <Example title="Line Chart">
        <Report title="Line Chart – Multiple" config={devices}>
          <ChartPlot type="line" data={months} grid axes curve="smooth" tooltip />
        </Report>
      </Example>
      <Example title="Pie Chart">
        <Report title="Pie Chart – Donut with Text" config={visitors}>
          <ChartPlot type="pie" data={browsers} innerRadius={66} centerText={total.toLocaleString('en-US')}
            centerLabel="Visitors" tooltip />
        </Report>
      </Example>
      <Example title="Radial Chart">
        <Report title="Radial Chart – Shape" config={visitors}>
          <ChartPlot type="radial" data={[{ label: 'Safari', visitors: 1260 }]} endAngle={250}
            innerRadius={70} centerText="1,260" centerLabel="Visitors" tooltip />
        </Report>
      </Example>
      <Example title="Radar Chart">
        <Report title="Radar Chart – Multiple" config={devices}>
          <ChartPlot type="radar" data={months} grid="polygon" axes tooltip />
        </Report>
      </Example>
    </ExampleWrapper>
  )
}
