import {
  defaultPresets, legacyChartColors, legacyFields, presetBases, presetBits, presetValues,
} from './preset-data'

export { defaultPresets, fonts, presetValues, radii, shufflePresets } from './preset-data'

// Base names describe upstream design links. All presets use Fict components.
export const PRESET_BASES = presetBases
export const PRESET_STYLES = presetValues.style
export const PRESET_BASE_COLORS = presetValues.baseColor
export const PRESET_THEMES = presetValues.theme
export const PRESET_CHART_COLORS = presetValues.chartColor
export const PRESET_ICON_LIBRARIES = presetValues.iconLibrary
export const PRESET_FONTS = presetValues.font
export const PRESET_FONT_HEADINGS = presetValues.fontHeading
export const PRESET_RADII = presetValues.radius
export const PRESET_MENU_ACCENTS = presetValues.menuAccent
export const PRESET_MENU_COLORS = presetValues.menuColor
export const V1_CHART_COLOR_MAP: Readonly<Record<string, string>> = legacyChartColors

export type PresetBase = typeof presetBases[number]
export type PresetKey = keyof typeof presetValues
export type PresetConfig = { [K in PresetKey]: typeof presetValues[K][number] }

const fields = Object.keys(presetBits) as PresetKey[]
const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

function selectConfig(select: (options: readonly string[]) => string): PresetConfig {
  return Object.fromEntries(fields.map(key => [key, select(presetValues[key])])) as PresetConfig
}

export const DEFAULT_PRESET_CONFIG = selectConfig(options => options[0])

export function isPresetBase(value: unknown): value is PresetBase {
  return presetBases.includes(value as PresetBase)
}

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
  return 'b' + toBase62(value)
}

export function toBase62(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Expected a non-negative safe integer.')
  let code = ''
  do {
    code = digits[value % digits.length] + code
    value = Math.floor(value / digits.length)
  } while (value)
  return code
}

export function fromBase62(input: string): number {
  let value = 0
  for (const char of input) {
    const index = digits.indexOf(char)
    if (index === -1) return -1
    value = value * digits.length + index
    if (!Number.isSafeInteger(value)) return -1
  }
  return value
}

export function isPresetCode(value: string): boolean {
  return typeof value === 'string' && /^[ab][0-9a-zA-Z]{1,9}$/.test(value)
}

export function isValidPreset(code: string): boolean {
  return decodePreset(code) !== null
}

export function generateRandomConfig(): PresetConfig {
  return selectConfig(options => options[Math.floor(Math.random() * options.length)])
}

export function generateRandomPreset(): string {
  return encodePreset(generateRandomConfig())
}

/** Accept v1 and v2 preset codes, rejecting unknown fields instead of silently applying defaults. */
export function decodePreset(code: string): PresetConfig | null {
  if (!isPresetCode(code)) return null
  let value = fromBase62(code.slice(1))
  if (value < 0) return null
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
