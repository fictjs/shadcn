import { decodePresetCode } from '../src/commands/preset'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PRESET_CONFIG, PRESET_BASES, PRESET_STYLES, fromBase62, generateRandomConfig,
  generateRandomPreset, isPresetBase, isPresetCode, isValidPreset, toBase62,
  decodePreset, defaultPresets, encodePreset, fonts, isPresetValue, presetValues, resolvePreset,
} from '../packages/styles/src/preset'

describe('portable shadcn preset codes', () => {
  it('distinguishes syntax, supported fields, and portable base names', () => {
    expect(PRESET_STYLES).toEqual(presetValues.style)
    expect(PRESET_BASES.every(isPresetBase)).toBe(true)
    expect(isPresetBase('fict')).toBe(false)
    expect(isPresetCode('bzzzzzzzzz')).toBe(true)
    expect(isValidPreset('bzzzzzzzzz')).toBe(false)
    expect(isPresetCode('c0')).toBe(false)
    expect(isValidPreset('a0')).toBe(true)
    expect(decodePreset('b0')).toEqual(DEFAULT_PRESET_CONFIG)
    for (const n of [0, 1, 62, 4096, 2 ** 40, Number.MAX_SAFE_INTEGER]) expect(fromBase62(toBase62(n))).toBe(n)
    expect(fromBase62('!')).toBe(-1)
    expect(fromBase62('zzzzzzzzzzzz')).toBe(-1)
    expect(() => toBase62(Infinity)).toThrow(RangeError)
    for (let i = 0; i < 100; i++) {
      const config = generateRandomConfig()
      expect(decodePreset(encodePreset(config))).toEqual(config)
      expect(isValidPreset(generateRandomPreset())).toBe(true)
    }
  })

  it('matches the reference code including the high-order chart and heading fields', () => {
    const preset = {
      style: 'rhea', theme: 'amber', chartColor: 'blue', baseColor: 'taupe', font: 'geist-mono',
      fontHeading: 'instrument-serif', iconLibrary: 'tabler', menuAccent: 'bold',
      menuColor: 'inverted-translucent', radius: 'large',
    } as const
    expect(encodePreset(preset)).toBe('b8P7qfNSCR')
    expect(decodePreset('b8P7qfNSCR')).toEqual(preset)
    expect(resolvePreset('https://ui.shadcn.com/create?preset=b8P7qfNSCR')).toEqual(preset)
    expect(encodePreset({ style: 'lyra' })).toBe('buFywKm')
    expect(encodePreset()).toBe('b0')
  })

  it('derives the legacy chart palette for v1 and round trips every field and built-in preset', () => {
    expect(decodePreset('a0')).toMatchObject({ chartColor: 'blue', fontHeading: 'inherit' })
    expect(decodePreset('b0')).toMatchObject({ chartColor: 'neutral', fontHeading: 'inherit' })
    for (const [field, alternatives] of Object.entries(presetValues)) {
      for (const selected of alternatives) {
        expect(decodePreset(encodePreset({ [field]: selected }))).toMatchObject({ [field]: selected })
      }
    }
    expect(Object.keys(defaultPresets)).toHaveLength(8)
    for (const name of Object.keys(defaultPresets)) {
      const values = resolvePreset(name)
      expect(decodePreset(encodePreset(values))).toEqual(values)
    }
    expect(new Set(fonts.map(font => font.name))).toEqual(new Set(presetValues.font))
    expect(resolvePreset('sera')).toMatchObject({ font: 'noto-sans', fontHeading: 'playfair-display' })
  })

  it('carries legacy Create overrides to a portable code and a canonical Fict URL', () => {
    const input = 'https://example.org/create?preset=a0&chartColor=red&fontHeading=lora&rtl=true&pointer=true&ref=ignore'
    const result = decodePresetCode(input)
    expect(result.values).toMatchObject({ chartColor: 'red', fontHeading: 'lora' })
    expect(decodePreset(result.code)).toEqual(result.values)
    expect(result.url).toBe(`https://fictjs.github.io/shadcn/create?preset=${result.code}&rtl=true&pointer=true`)
    expect(resolvePreset('https://example.org/?preset=vega&chartColor=bad&fontHeading=--bad')).toEqual(resolvePreset('vega'))
    expect(resolvePreset('https://example.org/?preset=vega&chartColor=red').chartColor).toBe('red')
    expect(resolvePreset('vega').chartColor).toBe('neutral')
  })

  it('rejects unknown values, versions, overflowing codes and URLs without a code', () => {
    for (const code of ['', 'vo', 'a', 'b!', 'bzzzzzzzzz', 'b4', 'a0000000000']) {
      expect(decodePreset(code)).toBeNull()
    }
    expect(isPresetValue('font', 'constructor')).toBe(false)
    expect(() => resolvePreset('__proto__')).toThrow()
    expect(() => resolvePreset('https://example.com/create')).toThrow()
  })
})
