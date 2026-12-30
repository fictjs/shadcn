import { createSignal } from 'fict/advanced'
import { ChartPlot, createChartInteraction, type ChartDotProps } from '@fictjs/shadcn-charts'

const data = [{ label: 'Jan', value: 12 }, { label: 'Feb', value: 32 }, { label: 'Mar', value: 19 }]

function renderPoint({ cx, cy, datum, seriesIndex, color }: ChartDotProps) {
  if (datum.index === 1) return null
  return <circle cx={cx} cy={cy} r={6} fill={color} data-value={datum.values[seriesIndex].value} />
}

export default function Charts() {
  const selected = createSignal('')
  const axes = createSignal(true)
  const reversed = createSignal(false)
  const selection = createChartInteraction()
  selection.tooltip({ defaultIndex: 1 })
  return (
    <div style={{ maxWidth: '440px' }}>
      <ChartPlot type="area" data={data} gradient dots tooltip label="Visits" onSelect={row => selected(row.label)} />
      <ChartPlot type="area" data={data} gradient label="Sales" dots={renderPoint} />
      <ChartPlot type="pie" data={data} innerRadius={48} centerText="63" />
      <ChartPlot type="radial" data={data} />
      <ChartPlot type="radar" data={data} grid="circle" />
      <button onClick={() => axes(!axes())}>Axes</button>
      <button onClick={() => reversed(!reversed())}>Reverse</button>
      <ChartPlot type="line" data={data} responsive width={390} height={232} reversed={reversed()} axes={axes()} interaction={selection} label="Forecast" />
      <span data-current="forecast">{selection.active()?.label}</span>
      <ChartPlot type="bar" data={data} label="Rank" reversed horizontal tooltip />
      <output>{selected()}</output>
    </div>
  )
}
