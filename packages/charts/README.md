# @fictjs/shadcn-charts

Responsive, accessible SVG charts for Fict. Import `ChartPlot` from
`@fictjs/shadcn-charts` or install the shadcn `chart` entry for a local copy
of the same implementation. The chart does not require a React runtime.

By default the SVG scales its entire viewBox to the available width. For a
fixed-height chart, pass `responsive height={250}`. The plot observes its
container and recalculates the coordinates and ticks when its width changes.
`width` supplies the initial width during SSR and before measurement. A
hidden panel keeps its last nonzero measurement until it becomes visible.

```tsx
import { ChartPlot } from '@fictjs/shadcn-charts'

const data = [{ month: 'Jan', visits: 12 }, { month: 'Feb', visits: 21 }]

export function Visits() {
  return (
    <ChartPlot
      label="Monthly visits"
      type="area"
      data={data}
      category="month"
      series={[{ key: 'visits', label: 'Visits', color: 'var(--chart-1)' }]}
      gradient
      tooltip
    />
  )
}
```

Choose `area`, `bar`, `line`, `pie`, `radar` or `radial`. Data may be an array
or an accessor. Cartesian charts accept a `curve`, `dots`, `axes` and optional
`stacked` or `stacked="expand"` series. Use `axes="x"` or `axes="y"` to show
one axis without reserving space for the other. Set `axes={false}` to hide
both. Set `reversed` to flip the category axis without reordering your data.
The first row stays at index 0 for tooltips and callbacks. Pass
`tickFormatter={(label, index) => label.slice(0, 3)}` to shorten category
ticks while keeping full labels for tooltips and screen readers. Horizontal bars
also support Up and Down for moving between rows.

Set `insideLabels` on horizontal bars or pie slices to put the category inside
each shape. Combine it with `labels` for numeric values outside the shape.
`labelLines` connects the outside labels to the pie.

A positive `innerRadius` cuts a donut hole in a pie. Polar angles are measured clockwise in degrees from twelve
o'clock. Polar charts ignore negative radii and nonpositive pie weights.

Line and area plots support `curve="natural"` for a natural cubic spline and
`curve="monotone"` to keep each segment between its two endpoint values.
`linear` and `step` draw straight segments and steps. The default `smooth`
uses horizontal tangents at each point.

Pass `dots` a function to draw a custom SVG marker on a line, area or radar
plot. Its `ChartDotProps` include `cx`, `cy`, `color`, `datum` and `seriesIndex`.
A function may return `null` to omit an individual marker.

Radar charts accept `radiusAxisAngle` to display numeric ticks along a
radius in degrees clockwise from the top. Set `axes={false}` to omit the
category names. The value ticks follow the series scale and `gridLevels`.
A `labels` formatter can return multiple lines separated by `\n`.

For partial radial charts, set `grid="circle"` to draw complete rings behind
the values. Use `gridFill` for a track as thick as the ring. Angles start at
the top and increase clockwise. Labels follow the starting angle.

Pass a function to `tooltip` for custom content. Pointer hover or focus activates
a datum. Tab enters an interactive plot at the last focused point and leaves it
in one step. Left and Right follow the plotted order, including reversed axes.
Horizontal bars also accept Up and Down. Home and End move to the first and
last data points. Escape dismisses the tooltip. Enter or Space calls `onSelect`
when supplied. Use `buildPlot(options)` for standalone
geometry with the same viewBox dimensions as the renderer.

To coordinate a separate tooltip with a plot, create a controller with
`createChartInteraction()` inside the component. Call
`controller.tooltip({ defaultIndex: 1 })` to start at the second row and pass
`interaction={controller}` to `ChartPlot`. Read `controller.active()` for the
current datum. For bars, lines and areas, the controller also draws a guide
unless you set `cursor: false`. Missing or unplotted indices select nothing.
The local shadcn `ChartContainer` and `ChartTooltip` handle this setup for you.
