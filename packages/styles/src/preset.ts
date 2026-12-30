import {
  defaultPresets, legacyChartColors, legacyFields, presetBits, presetValues,
} from './preset-data'

export { defaultPresets, fonts, presetValues, radii, shufflePresets } from './preset-data'

export type PresetKey = keyof typeof presetValues
export type PresetConfig = { [K in PresetKey]: typeof presetValues[K][number] }

const fields = Object.keys(presetBits) as PresetKey[]
const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

export function isPresetValue<K extends PresetKey>(key: K, value: unknown): value is PresetConfig[K] {
  return Object.hasOwn(presetValues, key) && (presetValues[key] as readonly unknown[]).includes(value)
}

/** Encode v2 using arithmetic to preserve fields above bit 32. */
export function encodePreset(config: Partial<PresetConfig> = {}): string {
  let value = 0
  for (let i = fields.length - 1; i >= 0; i--) {
    const key = fields[i]
    const selection = config[key] ?? presetValues[key][0]
    const index = (presetValues[key] as readonly string[]).indexOf(selection)
    if (index < 0) throw new Error(`Unknown ${key}: ${selection}`)
    value = value * 2 ** presetBits[key] + index
  }
  let code = ''
  do {
    code = digits[value % digits.length] + code
    value = Math.floor(value / digits.length)
  } while (value)
  return 'b' + code
}

/** Accept v1 and v2 preset codes, rejecting unknown fields instead of silently applying defaults. */
export function decodePreset(code: string): PresetConfig | null {
  if (!/^[ab][0-9a-zA-Z]{1,9}$/.test(code)) return null
  let value = 0
  for (const char of code.slice(1)) value = value * digits.length + digits.indexOf(char)
  if (!Number.isSafeInteger(value)) return null
  const config: Record<string, string> = {}
  for (const key of code[0] === 'a' ? legacyFields : fields) {
    const range = 2 ** presetBits[key]
    const selection = presetValues[key][value % range]
    if (selection === undefined) return null
    config[key] = selection
    value = Math.floor(value / range)
  }
  if (value) return null
  if (code[0] === 'a') {
    config.fontHeading = 'inherit'
    config.chartColor = Object.hasOwn(legacyChartColors, config.theme)
      ? legacyChartColors[config.theme as keyof typeof legacyChartColors] : config.theme
  }
  return config as PresetConfig
}

function presetValuesForKey(key: string | null): PresetConfig {
  if (key && Object.hasOwn(defaultPresets, key)) {
    const preset = defaultPresets[key as keyof typeof defaultPresets]
    return Object.fromEntries(fields.map(field => [field, preset[field]])) as PresetConfig
  }
  const decoded = key ? decodePreset(key) : null
  if (!decoded) throw new Error('Expected a preset name, a valid preset code or a Create URL with a preset.')
  return decoded
}

/** Resolve Create links locally, including separate fields used by older links. */
export function resolvePreset(input: string): PresetConfig {
  if (!/^https?:\/\//i.test(input)) return presetValuesForKey(input)
  const params = new URL(input).searchParams
  const config = presetValuesForKey(params.get('preset'))
  const chart = params.get('chartColor')
  const heading = params.get('fontHeading')
  if (isPresetValue('chartColor', chart)) config.chartColor = chart
  if (isPresetValue('fontHeading', heading)) config.fontHeading = heading
  return config
}
