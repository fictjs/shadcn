import { expect, it } from 'vitest'

import { designFields, normalizeCreatePreset, shuffleCandidates, shuffleDesign } from '../apps/v4/src/create-design'
import { encodePreset, resolvePreset, shufflePresets } from '../packages/styles/src/preset'

it('keeps the curated Create shuffle set decodable and avoids repeating a selection', () => {
  expect(new Set(shufflePresets).size).toBe(25)
  for (const entry of shufflePresets) {
    const preset = normalizeCreatePreset(resolvePreset(entry))
    const current = { preset, rtl: false, pointer: true }
    const next = shuffleDesign(current, new Set())
    expect(encodePreset(next.preset!)).not.toBe(encodePreset(preset))
    expect(shuffleDesign(current, new Set(designFields.map(field => field.key)))).toBe(current)
  }
})

it('keeps locks even if a new base, menu surface or body font would discard them', () => {
  const preset = {
    ...resolvePreset('sera'), menuAccent: 'bold', fontHeading: 'inter',
  } as const
  const lock = new Set(['theme', 'chartColor', 'menuAccent', 'fontHeading'])
  const options = shuffleCandidates({ preset, rtl: true, pointer: false }, lock)
  expect(options.length).toBeGreaterThan(0)
  for (const next of options) {
    expect(next).toMatchObject({
      theme: 'taupe', baseColor: 'taupe', chartColor: 'taupe', menuAccent: 'bold', fontHeading: 'inter',
    })
    expect(next.menuColor).not.toContain('translucent')
    expect(next.font).not.toBe('inter')
  }
})
