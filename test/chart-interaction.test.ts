import { createRoot } from 'fict'
import { describe, expect, it } from 'vitest'

import { buildPlot, createChartInteraction } from '../packages/charts/src'

describe('chart tooltip selection', () => {
  it('resolves original row indices and ignores unplotted pie slices', () => {
    const root = createRoot(createChartInteraction)
    const interaction = root.value
    const plot = () => buildPlot({ type: 'pie', data: [{ value: 0 }, { label: 'Visits', value: 5 }] })
    const clear = interaction.tooltip({ defaultIndex: 1 })
    expect(interaction.active()).toBeUndefined()
    const disconnect = interaction.connect(plot)
    expect(interaction.active()?.label).toBe('Visits')
    interaction.tooltip({ defaultIndex: 1, cursor: false })
    clear()
    expect(interaction.active()?.label).toBe('Visits')
    expect(interaction.cursor(plot)).toBeNull()
    for (const index of [-1, 0, 0.5, 2, Infinity]) {
      interaction.tooltip({ defaultIndex: index })
      expect(interaction.active()).toBeUndefined()
    }
    disconnect()
    root.dispose()
  })

  it('does not revive a dismissed default or clear a selection on a different plot', () => {
    const root = createRoot(createChartInteraction)
    const interaction = root.value
    const first = () => buildPlot({ type: 'line', data: [{ label: 'Jan', value: 2 }] })
    const second = () => buildPlot({ type: 'bar', data: [{ label: 'Feb', value: 4 }] })
    interaction.connect(first)
    const disconnect = interaction.connect(second)
    interaction.tooltip({ defaultIndex: 0 })
    expect(interaction.cursor(first)?.datum.label).toBe('Jan')
    interaction.select(second, second().groups[0])
    interaction.select(first, null)
    expect(interaction.active()?.label).toBe('Feb')
    expect(interaction.cursor(first)).toBeNull()
    interaction.select(second, null)
    expect(interaction.active()).toBeUndefined()
    interaction.select(second, second().groups[0])
    disconnect()
    expect(interaction.active()).toBeUndefined()
    root.dispose()
  })
})
