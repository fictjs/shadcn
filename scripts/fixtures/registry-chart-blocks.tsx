import { ChartAreaInteractiveBlock } from '@/components/blocks/chart-area-interactive'
import { ChartBarInteractiveBlock } from '@/components/blocks/chart-bar-interactive'
import { ChartPieInteractiveBlock } from '@/components/blocks/chart-pie-interactive'
import { ChartLineInteractiveBlock } from '@/components/blocks/chart-line-interactive'
import { ChartLineDotsCustomBlock } from '@/components/blocks/chart-line-dots-custom'
import { ChartRadarGridCircleBlock } from '@/components/blocks/chart-radar-grid-circle'
import { ChartRadialStackedBlock } from '@/components/blocks/chart-radial-stacked'
import { ChartTooltipAdvancedBlock } from '@/components/blocks/chart-tooltip-advanced'

export default function ChartBlockFixture() {
  return (
    <div>
      <ChartAreaInteractiveBlock />
      <ChartBarInteractiveBlock />
      <ChartPieInteractiveBlock />
      <ChartLineInteractiveBlock />
      <ChartLineDotsCustomBlock />
      <ChartRadarGridCircleBlock />
      <ChartRadialStackedBlock />
      <ChartTooltipAdvancedBlock />
    </div>
  )
}
