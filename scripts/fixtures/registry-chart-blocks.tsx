import { ChartAreaInteractiveBlock } from '@/components/blocks/chart-area-interactive'
import { ChartBarInteractiveBlock } from '@/components/blocks/chart-bar-interactive'
import { ChartPieStackedBlock } from '@/components/blocks/chart-pie-stacked'
import { ChartPieDonutTextBlock } from '@/components/blocks/chart-pie-donut-text'
import { ChartPieInteractiveBlock } from '@/components/blocks/chart-pie-interactive'
import { ChartLineInteractiveBlock } from '@/components/blocks/chart-line-interactive'
import { ChartLineDotsCustomBlock } from '@/components/blocks/chart-line-dots-custom'
import { ChartRadarGridCircleBlock } from '@/components/blocks/chart-radar-grid-circle'
import { ChartRadialShapeBlock } from '@/components/blocks/chart-radial-shape'
import { ChartRadialTextBlock } from '@/components/blocks/chart-radial-text'
import { ChartRadialStackedBlock } from '@/components/blocks/chart-radial-stacked'
import { ChartTooltipAdvancedBlock } from '@/components/blocks/chart-tooltip-advanced'

export default function ChartBlockFixture() {
  return (
    <div>
      <ChartAreaInteractiveBlock />
      <ChartBarInteractiveBlock />
      <ChartPieInteractiveBlock />
      <ChartPieStackedBlock />
      <ChartPieDonutTextBlock />
      <ChartLineInteractiveBlock />
      <ChartLineDotsCustomBlock />
      <ChartRadarGridCircleBlock />
      <ChartRadialStackedBlock />
      <ChartRadialShapeBlock />
      <ChartRadialTextBlock />
      <ChartTooltipAdvancedBlock />
    </div>
  )
}
