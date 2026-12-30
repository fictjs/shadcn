import path from 'node:path'
import { githubRegistrySession, parseGitHubRegistry } from '../../packages/registry/src/github'
import type { Command } from 'commander'

export function registerRegistry(program: Command) {
  const registry = program.command('registry').description('Validate and distribute a custom Fict registry')
  const cwd = () => path.resolve(program.opts<{ cwd?: string }>().cwd ?? process.cwd())
  for (const parent of [program, registry]) {
    parent.command('build')
      .description('Build registry item manifests, catalog and index')
      .argument('[registry]', 'Registry source', 'registry.json')
      .option('-o, --output <path>', 'Output directory', 'public/r')
      .option('-v, --verbose', 'List all generated files')
      .option('--dry-run', 'Check inputs and outputs without writing')
      .action(async (registryFile, options) => {
        const { buildRegistry } = await import('../../packages/registry/src/build')
        const result = await buildRegistry({ cwd: cwd(), registryFile, outputDir: options.output, dryRun: options.dryRun })
        console.log(`${options.dryRun ? 'Would build' : 'Built'} ${result.items} items in ${result.outputDir}`)
        if (options.verbose) for (const file of result.files) console.log('  - ' + path.relative(cwd(), file))
      })
  }

  registry.command('add')
    .description('Configure project registries using @namespace=url')
    .argument('<registries...>', 'For example, @team=https://example.org/r/{name}.json')
    .option('-f, --force', 'Replace an existing registry definition')
    .option('-s, --silent', 'Mute output')
    .option('--dry-run', 'Validate without changing the project')
    .action(async (registries, options) => {
      const { runRegistryAdd } = await import('../commands/registry-add')
      const changes = await runRegistryAdd({ ...options, cwd: cwd(), registries })
      if (!options.silent) console.log(changes.length
        ? (options.dryRun ? 'Would configure ' : 'Configured ') + changes.join(', ')
        : 'All registries are already configured.')
    })

  registry.command('validate')
    .description('Check a local or GitHub registry, includes, targets and dependencies')
    .argument('[registry]', 'Registry source', 'registry.json')
    .option('--json', 'Output the validation report as JSON')
    .action(async (registryFile, options) => {
      const { validateRegistry, formatRegistryDiagnostics } = await import('../../packages/registry/src/source')
      const github = !registryFile.endsWith('.json') && parseGitHubRegistry(registryFile)
      const report = github ? await githubRegistrySession(registryFile).validate() : await validateRegistry({ cwd: cwd(), registryFile })
      if (options.json) console.log(JSON.stringify(report, null, 2))
      if (!report.valid) throw new Error(options.json ? 'Registry validation failed.' : formatRegistryDiagnostics(report))
      if (!options.json) {
        console.log(`Registry is valid. Checked ${report.registryFiles} registry files and ${report.items} items.`)
        for (const file of report.registryFilePaths) console.log('  - ' + (github ? file : path.relative(cwd(), file)))
      }
    })
}
