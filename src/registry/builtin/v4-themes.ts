import { THEMES, type Theme } from '../../../apps/v4/registry/themes'
import license from '../../../templates/theme-license.txt?raw'
import type { RegistryEntry } from '../types'

function tokens(theme: Theme, mode: 'light' | 'dark') {
  const result: string[] = []
  for (const [name, color] of Object.entries(theme.cssVars[mode])) {
    if (/^(chart-|sidebar|radius)/.test(name)) {
      result.push(`  --${name}: ${color};`)
    } else {
      // Preserve the old HSL channel contract for existing Tailwind configs.
      // New scaffolds can use the exact wide-gamut value.
      result.push(`  --${name}: ${theme.fallback[mode][name]};`, `  --fictcn-${name}: ${color};`)
    }
  }
  return result.join('\n')
}

export const v4Themes: RegistryEntry[] = THEMES.map(theme => {
  const name = 'theme-v4-' + theme.name
  const selector = `:is(.${name}, [data-theme="${theme.name}"])`
  return {
    name,
    version: '0.7.0',
    type: 'theme',
    description: `${theme.title} v4 ${theme.cssVars.light.background ? 'base' : 'accent'} palette`,
    dependencies: [],
    registryDependencies: [],
    files: [{
      path: `{{themesDir}}/${name}.css`,
      content: () => `/*!
${license.trim()}
*/
${selector} {
${tokens(theme, 'light')}
}

.dark${selector},
.dark ${selector},
${selector} .dark {
${tokens(theme, 'dark')}
}
`,
    }],
  }
})
