import { builtinFonts } from './fonts'
import { componentIcons, exampleIcons } from './component-icons'
import { v4Themes } from './v4-themes'
import { showcaseBlocks } from './showcase-blocks'
import { sidebarBlocks } from './sidebar-blocks'
import { authBlocks } from './auth-blocks'
import { calendarBlocks } from './calendar-blocks'
import { compositions } from './compositions'
import { builtinBlocks as coreBuiltinBlocks } from './blocks'
import { basicComponentRegistry } from './basic'
import { dataComponentRegistry } from './data'
import { expandedBlockRegistry, expandedComponentRegistry, expandedThemeRegistry } from './expanded'
import { feedbackComponentRegistry } from './feedback'
import { formComponentRegistry } from './forms'
import { navigationComponentRegistry } from './navigation'
import { overlayComponentRegistry } from './overlay'
import { builtinThemes as coreBuiltinThemes } from './themes'
import type { RegistryEntry } from '../types'

export { builtinBlocks as coreBuiltinBlocks } from './blocks'
export { builtinThemes as coreBuiltinThemes } from './themes'

export const builtinBlocks: RegistryEntry[] = [...coreBuiltinBlocks, ...calendarBlocks, ...showcaseBlocks, ...sidebarBlocks, ...authBlocks, ...expandedBlockRegistry]
export const builtinThemes: RegistryEntry[] = [...coreBuiltinThemes, ...expandedThemeRegistry, ...v4Themes]

export const builtinComponents: RegistryEntry[] = [
  ...basicComponentRegistry,
  ...formComponentRegistry,
  ...overlayComponentRegistry,
  ...navigationComponentRegistry,
  ...feedbackComponentRegistry,
  ...dataComponentRegistry,
  ...expandedComponentRegistry,
  ...compositions,
  componentIcons,
  exampleIcons,
]

export function toRegistryMap(entries: RegistryEntry[]): Record<string, RegistryEntry> {
  return Object.assign(Object.create(null), Object.fromEntries(entries.map(entry => [entry.name, entry])))
}

export const builtinRegistry = toRegistryMap(builtinComponents)
export const builtinBlockRegistry = toRegistryMap(builtinBlocks)
export const builtinThemeRegistry = toRegistryMap(builtinThemes)
export const builtinLibrary = toRegistryMap([...builtinComponents, ...builtinBlocks, ...builtinThemes, ...builtinFonts])
