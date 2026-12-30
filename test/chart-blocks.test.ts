import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinBlock } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'
import { cards } from '../src/registry/builtin/chart-content.json'
import { charts } from './fixtures/react-registry.json'

describe('chart block recipes', () => {
  it.each(charts)('installs %s as an independent plot', name => {
    const entry = getBuiltinBlock(name)!
    const [{ content }] = renderRegistryEntryFiles(entry, DEFAULT_CONFIG)
    const card = cards[name as keyof typeof cards]
    const icons = Object.values(card.config).flatMap(series => 'icon' in series ? [series.icon] : [])
    expect(content.includes('<CardFooter')).toBe('footer' in card)
    if ('footer' in card) expect(content).toContain(card.footer)
    const selector = ['chart-area-interactive', 'chart-pie-interactive'].includes(name)
    expect(entry.registryDependencies).toEqual([
      'card', 'chart',
      ...(selector ? ['select'] : []),
      ...(icons.length || 'footer' in card ? ['example-icons'] : []),
    ])
    expect(content.includes('<SelectTrigger')).toBe(selector)
    for (const icon of icons) expect(content).toContain(`<${icon}Icon `)
    expect(content.includes('<ChartLegend')).toBe('legend' in card)
    for (const key of card.series) expect(content).toContain(`${key}: { label:`)
    expect(entry.description).toBe(card.description)
    expect(content).toContain(`<CardTitle>${card.title}</CardTitle>`)
    expect(content).toContain(`<CardDescription>${card.subtitle}</CardDescription>`)
    const [, kind] = name.split('-')
    expect(content).toContain(`<ChartPlot type="${kind === 'tooltip' ? 'bar' : kind}"`)
    if ('axes' in card) {
      if (card.axes === 'xy') expect(content).not.toContain(' axes=')
      else expect(content).toContain(card.axes === 'none' ? 'axes={false}' : `axes="${card.axes}"`)
      expect(content.includes('grid={false}')).toBe(!card.grid)
    }
    if ('curve' in card) {
      expect(content).toContain(`curve="${card.curve}"`)
      expect(content.includes(' gradient')).toBe('gradient' in card)
      expect(content.includes(' stacked')).toBe('stacked' in card)
    }
    if (kind === 'tooltip') expect(content).toContain('<ChartTooltip content=')
    if (name.endsWith('-interactive')) expect(content).toContain('createSignal')
    if (name.includes('stacked')) expect(content).toContain(' stacked')
    if (name.endsWith('-legend')) expect(content).toContain('<ChartLegend')
    if (name.endsWith('-gradient')) expect(content).toContain(' gradient')
    if (name.includes('donut')) expect(content).toContain(' innerRadius=')
    if (name.endsWith('-horizontal')) expect(content).toContain(' horizontal')
    if (name.endsWith('-step')) expect(content).toContain('curve="step"')
  })
})
