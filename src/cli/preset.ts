import type { Command } from 'commander'
import { decodePresetCode, listPresets, openPreset, resolveProjectPreset } from '../commands/preset'

function report(preset: ReturnType<typeof decodePresetCode> | null, json: boolean) {
  if (json) console.log(JSON.stringify(preset, null, 2))
  else if (preset === null) console.log('No portable style is configured for this project.')
  else console.log([
    `code         ${preset.code}`,
    `version      ${preset.version}`,
    ...Object.entries(preset.values).map(([key, value]) =>
      key.padEnd(13) + value + (preset.derived.includes(key) ? ' *' : '')),
    `url          ${preset.url}`,
    ...(preset.derived.length ? ['* Derived from the style or preset version.'] : []),
  ].join('\n'))
}

export function registerPreset(program: Command) {
  const preset = program.command('preset').description('Inspect and share design presets')
  preset.command('list').description('List built-in presets and share codes')
    .option('--json', 'Output as JSON')
    .action(options => {
      const items = listPresets()
      console.log(options.json ? JSON.stringify(items, null, 2)
        : items.map(item => [item.name, item.code, item.description].join('\t')).join('\n'))
    })
  preset.command('decode <preset>').description('Decode a name, share code or Create URL')
    .option('--json', 'Output as JSON')
    .action((input: string, options) => report(decodePresetCode(input), options.json))
  preset.command('url <preset>').description('Print a Fict Create URL')
    .action((input: string) => console.log(decodePresetCode(input).url))
  preset.command('open <preset>').description('Open a preset in the browser')
    .action(openPreset)
  preset.command('resolve').description('Resolve the current project settings into a share code')
    .aliases(['info', 'current'])
    .option('--json', 'Output as JSON')
    .action(async options => report(await resolveProjectPreset(program.opts().cwd), options.json))
}
