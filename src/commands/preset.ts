import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

import { designKeys } from '../../packages/styles/src/design'
import { defaultPresets, encodePreset, resolvePreset, type PresetConfig } from '../../packages/styles/src/preset'
import { loadConfig } from '../core/config'
import { findProjectRoot } from '../core/project'

function presetReport(values: PresetConfig, code: string, derived: string[]) {
  return {
    code, version: code[0], values, derived,
    url: `https://fictjs.github.io/shadcn/create?preset=${code}`,
  }
}

export function decodePresetCode(input: string) {
  const values = resolvePreset(input)
  const params = /^https?:\/\//i.test(input) ? new URL(input).searchParams : undefined
  const key = params ? params.get('preset') : input
  const overridden = params?.has('fontHeading') || params?.has('chartColor')
  const code = !overridden && key && /^[ab][a-zA-Z0-9]+$/.test(key) ? key : encodePreset(values)
  const result = presetReport(values, code, code[0] === 'a' ? ['chartColor'] : [])
  for (const flag of ['rtl', 'pointer']) {
    if (params?.get(flag) === 'true') result.url += '&' + flag + '=true'
  }
  return result
}

export function listPresets() {
  return Object.entries(defaultPresets).map(([name, preset]) => ({
    name, title: preset.title, description: preset.description, ...decodePresetCode(name),
  }))
}

export async function resolveProjectPreset(cwd = process.cwd()) {
  const config = await loadConfig(await findProjectRoot(cwd))
  if (config.style === 'tailwind-css-vars') return null
  const values = resolvePreset(config.style)
  const derived: string[] = []
  for (const key of designKeys) {
    const choice = config.design?.[key]
    if (choice === undefined) derived.push(key)
    else Object.assign(values, { [key]: choice })
  }
  const result = presetReport(values, encodePreset(values), derived)
  if (config.design?.rtl) result.url += '&rtl=true'
  if (config.design?.pointer) result.url += '&pointer=true'
  return result
}

/** Open only the fixed Fict Create origin, never the user-supplied URL. */
export async function openPreset(input: string) {
  const { url } = decodePresetCode(input)
  const run = promisify(execFile)
  if (process.platform === 'darwin') await run('open', [url])
  else if (process.platform === 'win32') await run('rundll32.exe', ['url.dll,FileProtocolHandler', url])
  else await run('xdg-open', [url])
}
