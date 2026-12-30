import path from 'node:path'
import type { Command } from 'commander'

export function registerRegistry(program: Command) {
  const registry = program.command('registry').description('Validate and distribute a custom Fict registry')
  const cwd = () => path.resolve(program.opts<{ cwd?: string }>().cwd ?? process.cwd())
  registry.command('validate')
    .description('Check a local registry, includes, targets and dependencies')
    .argument('[registry]', 'Registry source', 'registry.json')
    .option('--json', 'Output the validation report as JSON')
    .action(async (registryFile, options) => {
      const { validateRegistry, formatRegistryDiagnostics } = await import('../../packages/registry/src/source')
      const report = await validateRegistry({ cwd: cwd(), registryFile })
      if (options.json) console.log(JSON.stringify(report, null, 2))
      if (!report.valid) throw new Error(options.json ? 'Registry validation failed.' : formatRegistryDiagnostics(report))
      if (!options.json) {
        console.log(`Registry is valid. Checked ${report.registryFiles} registry files and ${report.items} items.`)
        for (const file of report.registryFilePaths) console.log('  - ' + path.relative(cwd(), file))
      }
    })
}
