import gray from '../../apps/v4/public/r/colors/gray.json'
import { THEMES } from '../../apps/v4/registry/themes'
import type { InlineColors } from '../../packages/registry/src/colors'
import type { Design } from '../../packages/styles/src/design'

export function inlinePalette(design: Design = {}): InlineColors {
  const base = design.baseColor ?? 'neutral'
  function colors(mode: keyof InlineColors) {
    const palette = (name?: string) => name === 'gray' ? gray.inlineColors[mode]
      : THEMES.find(theme => theme.name === name)?.cssVars[mode]
    const result: Record<string, string> = {
      'destructive-foreground': 'white', ...palette(base), ...palette(design.theme),
    }
    delete result.radius
    for (const [key, color] of Object.entries(palette(design.chartColor) ?? {})) {
      if (key.startsWith('chart-')) result[key] = color
    }
    if (design.menuAccent === 'bold') {
      result.accent = result.primary
      result['accent-foreground'] = result['primary-foreground']
    }
    return result
  }
  return { light: colors('light'), dark: colors('dark') }
}
