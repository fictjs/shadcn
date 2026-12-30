import { type Command, Option } from 'commander'
import { designFlags, designKeys, type DesignOptions } from '../../packages/styles/src/design'
import { presetValues } from '../../packages/styles/src/preset'
import { componentStyles } from '../core/styles'

const descriptions = {
  baseColor: 'Base palette',
  theme: 'Accent color',
  chartColor: 'Chart palette',
  font: 'Body font',
  fontHeading: 'Heading font',
  radius: 'Corner radius',
  iconLibrary: 'Component icons',
  menuColor: 'Menu background',
  menuAccent: 'Menu highlight',
}

export function designOptions(command: Command) {
  command.option('-p, --preset <preset>', 'Preset name, share code or Create URL')
    .addOption(new Option('--style <style>', 'Component style')
      .choices(['tailwind-css-vars', ...componentStyles.map(style => style.name)]))
  for (const key of designKeys) {
    const flag = key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
    command.addOption(new Option(`--${flag} <value>`, descriptions[key]).choices([...presetValues[key]]))
  }
  return command
    .option('--css-variables', 'Keep semantic color classes (default)')
    .option('--no-css-variables', 'Inline light and dark colors in component classes')
    .option('--rtl', 'Use right-to-left direction')
    .option('--no-rtl', 'Use left-to-right direction')
    .option('--pointer', 'Show a pointer over buttons')
    .option('--no-pointer', 'Use the default cursor')
}

type CliDesign = DesignOptions & { cssVariables?: boolean }

export function selectedDesign(options: CliDesign): CliDesign {
  const keys = ['preset', 'style', 'cssVariables', ...designKeys, ...designFlags] as const
  return Object.fromEntries(keys.filter(key => options[key] !== undefined).map(key => [key, options[key]]))
}
