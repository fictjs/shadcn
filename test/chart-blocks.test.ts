import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinBlock } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'
import { cards } from '../src/registry/builtin/chart-content.json'
import { charts } from './fixtures/react-registry.json'

describe('chart block recipes', () => {
  it.each(charts)('installs %s as an independent plot', name => {
    const entry = getBuiltinBlock(name)!
    expect(entry.registryDependencies).toEqual(['card', 'chart'])
    const [{ content }] = renderRegistryEntryFiles(entry, DEFAULT_CONFIG)
    const card = cards[name as keyof typeof cards]
    expect(entry.description).toBe(card.description)
    expect(content).toContain(`<CardTitle>${card.title}</CardTitle>`)
    expect(content).toContain(`<CardDescription>${card.subtitle}</CardDescription>`)
    const [, kind] = name.split('-')
    expect(content).toContain(`<ChartPlot type="${kind === 'tooltip' ? 'bar' : kind}"`)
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
