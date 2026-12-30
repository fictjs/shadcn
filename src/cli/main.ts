import { Command, Option } from 'commander'
import packageJson from '../../package.json'

import { parseGitHubRegistry } from '../../packages/registry/src/github'
import { getBuiltinBlock } from '../registry'
import { registerRegistry } from './registry'
import { registerPreset } from './preset'
import { designOptions, selectedDesign } from './design'
import { runApply } from '../commands/apply'
import { runAddPreview } from '../commands/add-preview'
import { runAdd } from '../commands/add'
import { runBlocksInstall } from '../commands/blocks'
import { runDiff } from '../commands/diff'
import { runDocs } from '../commands/docs'
import { runInfo } from '../commands/info'
import { runDoctor } from '../commands/doctor'
import { runInit } from '../commands/init'
import { runListFromRegistry } from '../commands/list'
import { runRemove } from '../commands/remove'
import { runSearchFromRegistry } from '../commands/search'
import { runThemeApply } from '../commands/theme'
import { runView } from '../commands/view'
import { runUpdate } from '../commands/update'

export async function main(argv: string[]): Promise<void> {
  // Registering -v globally would consume the verbose flag on build.
  if (argv[2] === '-v') {
    console.log(packageJson.version)
    return
  }
  const program = new Command()
  const baseOption = () => new Option('-b, --base <name>', 'Fict components using Fict Radix primitives')
    .choices(['fict', 'radix'])
  const location = (): { cwd?: string } => {
    const { cwd } = program.opts<{ cwd?: string }>()
    return cwd ? { cwd } : {}
  }

  program
    .name('fictcn')
    .description('Fict shadcn-style code distribution CLI')
    .version(packageJson.version)
    .option('-c, --cwd <cwd>', 'Use a different project directory')

  registerPreset(program)
  registerRegistry(program)

  const mcp = program.command('mcp')
    .description('Serve read-only Fict registry tools over MCP stdio')
    .action(async () => {
      const [{ serveStdio }, { createServer }] = await Promise.all([
        import('@modelcontextprotocol/server/stdio'), import('../mcp'),
      ])
      serveStdio(() => createServer(location()), {
        onerror: () => console.error('MCP transport error.'),
      })
    })

  mcp.command('init')
    .description('Configure a Fict MCP client for this project')
    .option('--client <name>', 'claude, cursor, vscode, codex or opencode')
    .option('-f, --force', 'Replace the existing fictcn server entry')
    .option('-s, --silent', 'Mute output')
    .option('--skip-install', 'Use npx if the CLI is not installed locally')
    .option('--dry-run', 'Preview the client configuration and dependency changes')
    .action(async options => {
      const { runMcpInit } = await import('../commands/mcp-init')
      await runMcpInit({ ...location(), ...options })
    })

  program.command('migrate')
    .description('Migrate Fict component imports or project design settings')
    .argument('[migration]', 'Migration name')
    .argument('[path]', 'Source file, directory or glob for cn, radix or rtl')
    .option('-l, --list', 'List available migrations')
    .option('-f, --from <name>', 'Check the current icon library or base color')
    .option('-t, --to <name>', 'New icon library or base color')
    .option('-y, --yes', 'Confirm the migration')
    .option('--dry-run', 'Report changes without writing or installing dependencies')
    .option('--skip-install', 'Skip package installation')
    .action(async (migration, path, options) => {
      const { migrations, runMigrate } = await import('../commands/migrate')
      if (options.list || !migration) {
        for (const [name, description] of Object.entries(migrations)) console.log(name.padEnd(14) + description)
        return
      }
      await runMigrate({ ...location(), migration, path, ...options })
    })

  program.command('eject')
    .description('Inline @fictjs/shadcn/tailwind.css and optionally remove the CLI')
    .option('-y, --yes', 'Confirm the changes')
    .option('-s, --silent', 'Mute output')
    .option('--keep-dependency', 'Keep the CLI for other scripts and imports')
    .option('--dry-run', 'Preview without changing files or dependencies')
    .action(async options => {
      const { runEject } = await import('../commands/eject')
      await runEject({ ...location(), ...options })
    })

  designOptions(program.command('init')
    .alias('create')
    .description('Initialize an existing Fict project or create a new app')
    .argument('[components...]', 'Optional registry items to install'))
    .addOption(new Option('-t, --template <template>', 'New project starter').choices(['kit', 'vite', 'start']))
    .option('-n, --name <name>', 'New project directory under --cwd')
    .option('--tsx', 'Generate TypeScript and TSX (the default)')
    .option('--no-tsx', 'Generate JavaScript and JSX')
    .addOption(new Option('-j, --javascript', 'Generate JavaScript and JSX').conflicts('tsx'))
    .option('--monorepo', 'Create an app and a shared UI workspace')
    .option('--no-monorepo', 'Create a single app (the default)')
    .option('-d, --defaults', 'Start with the Nova preset unless another preset is specified')
    .addOption(baseOption())
    .option('--reinstall', 'Restore items recorded in the lockfile without replacing local edits')
    .option('--no-reinstall', 'Skip restoring installed components')
    .option('-y, --yes', 'Run non-interactively (the default)')
    .option('-s, --silent', 'Suppress installation output')
    .option('-f, --force', 'Overwrite existing scaffold files')
    .option('--skip-install', 'Skip dependency installation')
    .option('--dry-run', 'Preview changes without writing files')
    .action(async (components: string[], options) => {
      await runInit({
        ...location(),
        ...(components.length ? { components } : {}),
        ...(options.name !== undefined && { name: options.name }),
        ...(options.template && { template: options.template }),
        ...(options.javascript ? { tsx: false } : options.tsx !== undefined ? { tsx: options.tsx } : {}),
        ...(options.monorepo ? { monorepo: true } : {}),
        ...(options.defaults ? { preset: 'nova' } : {}),
        ...(options.reinstall ? { reinstall: true } : {}),
        ...(options.silent ? { silent: true } : {}),
        ...selectedDesign(options),
        force: Boolean(options.force),
        skipInstall: Boolean(options.skipInstall),
        dryRun: Boolean(options.dryRun),
      })
    })

  designOptions(program.command('apply')
    .description('Apply a preset to an initialized project')
    .argument('[preset]', 'Preset name, share code or Create URL'))
    .option('--only <parts>', 'Apply only theme, font or theme,font')
    .option('--force', 'Replace locally changed component files or managed CSS')
    .option('--skip-install', 'Skip dependency installation')
    .option('--dry-run', 'Preview changes without writing files')
    .option('-s, --silent', 'Suppress the summary')
    .option('-y, --yes', 'Run non-interactively (the default)')
    .action(async (preset: string | undefined, options) => {
      if (preset && options.preset) throw new Error('Specify one preset, by name or with --preset.')
      await runApply({
        ...location(),
        ...selectedDesign(options),
        ...(preset ? { preset } : {}),
        only: options.only,
        force: Boolean(options.force),
        skipInstall: Boolean(options.skipInstall),
        dryRun: Boolean(options.dryRun),
        silent: Boolean(options.silent),
      })
    })

  program
    .command('add')
    .description('Add components, examples, blocks and themes to the current project')
    .argument('[components...]', 'Registry names, e.g. button dialog-example login-01')
    .option('-y, --yes', 'Run non-interactively (the default)')
    .option('-s, --silent', 'Suppress installation output')
    .option('-p, --path <path>', 'Install into a project directory or give the primary file a custom name')
    .option('-a, --all', 'Install all components and supporting hooks and libraries')
    .option('-o, --overwrite', 'Overwrite existing conflicting files')
    .option('--skip-install', 'Skip dependency installation')
    .option('--dry-run', 'Preview changes without writing files')
    .option('--view [path]', 'Print resolved file contents without installing')
    .option('--diff [path]', 'Show proposed changes without installing')
    .action(async (components: string[], options) => {
      if (options.view || options.diff) {
        const output = await runAddPreview({
          ...location(), components, path: options.path, all: options.all, view: options.view, diff: options.diff,
        })
        console.log(output)
        return
      }
      await runAdd({
        ...location(),
        ...(options.silent ? { silent: true } : {}),
        components,
        ...(options.path !== undefined && { path: options.path }),
        ...(options.all ? { all: true } : {}),
        overwrite: Boolean(options.overwrite),
        skipInstall: Boolean(options.skipInstall),
        dryRun: Boolean(options.dryRun),
      })
    })

  program
    .command('info')
    .description('Show project settings, package manager and installed registry items')
    .option('--json', 'Output as JSON')
    .action(async options => {
      const info = await runInfo(location().cwd)
      if (options.json) console.log(JSON.stringify(info, null, 2))
      else console.log([
        `${info.project} (${info.packageManager}) — ${info.root}`,
        `Fict ${info.fict ?? 'not declared'} · ${info.initialized ? info.config.style : 'uninitialized'}`,
        `Registry  ${info.config.registry}`,
        `Components  ${info.config.componentsDir}`,
        `Library  ${info.config.libDir}`,
        `CSS  ${info.config.css}`,
        ...Object.entries(info.installed).map(([kind, names]) => `${kind} (${names.length})  ${names.join(', ')}`),
      ].join('\n'))
    })

  program
    .command('docs')
    .description('Find Fict documentation, source and installable examples')
    .argument('<names...>', 'Components, hooks or example names')
    .addOption(baseOption())
    .option('--json', 'Output as JSON')
    .action((names: string[], options) => {
      const results = runDocs(names)
      if (options.json) console.log(JSON.stringify({ base: 'fict', results }, null, 2))
      else for (const item of results) console.log([
        item.component, item.links.docs, item.links.source, item.examples.join(', '),
      ].filter(Boolean).join('\n'))
    })

  program
    .command('view')
    .description('Print the registry items and files for this project as JSON')
    .argument('<items...>', 'Component, example, block or theme names')
    .option('--registry <registry>', 'Registry name or index URL')
    .option('--dependencies', 'Include all transitive registry dependencies')
    .action(async (items: string[], options) => {
      const payload = await runView({ ...location(), items, registry: options.registry, dependencies: options.dependencies })
      console.log(JSON.stringify(payload, null, 2))
    })

  program
    .command('diff')
    .description('Show local file differences against the configured registry')
    .option('-y, --yes', 'Run non-interactively (the default)')
    .argument('[entries...]', 'Optional registry entry names (components/blocks/themes)')
    .action(async (entries?: string[]) => {
      const result = await runDiff({ ...location(), components: entries })
      if (result.patches.length === 0) {
        console.log('No registry drift detected.')
        return
      }
      console.log(result.patches.join('\n'))
    })

  program
    .command('update')
    .description('Update installed registry entries from the configured registry')
    .argument('[entries...]', 'Optional registry entry names (components/blocks/themes)')
    .option('--force', 'Override local file changes')
    .option('--skip-install', 'Skip dependency installation')
    .option('--dry-run', 'Preview changes without writing files')
    .action(async (entries: string[] | undefined, options) => {
      await runUpdate({
        ...location(),
        components: entries,
        force: Boolean(options.force),
        skipInstall: Boolean(options.skipInstall),
        dryRun: Boolean(options.dryRun),
      })
    })

  program
    .command('remove')
    .alias('uninstall')
    .description('Remove installed registry entries and tracked files')
    .argument('<entries...>', 'Installed entry names, e.g. button auth/login-form theme-slate')
    .option('--force', 'Remove files even when local edits are detected')
    .option('--dry-run', 'Preview changes without deleting files')
    .action(async (entries: string[], options) => {
      await runRemove({
        ...location(),
        entries,
        force: Boolean(options.force),
        dryRun: Boolean(options.dryRun),
      })
    })

  program
    .command('doctor')
    .description('Validate project setup and dependency health')
    .action(async () => {
      const result = await runDoctor(location().cwd)
      if (!result.ok) {
        process.exitCode = 1
      }
    })

  program
    .command('list')
    .description('List registry entries')
    .argument('[registries...]', 'Project namespaces or registry URLs or owner/repository[#ref]')
    .option('-t, --type <type>', 'components | blocks | themes | examples | fonts | all or a search type', 'all')
    .option('-q, --query <query>', 'Filter by name or description')
    .option('-l, --limit <number>', 'Page size', Number)
    .option('-o, --offset <number>', 'Number of matches to skip', Number)
    .option('--registry <registry>', 'Registry source (builtin, @namespace, owner/repository[#ref] or URL)')
    .option('--json', 'Output as JSON')
    .action(async (registries: string[], options) => {
      const types: Record<string, string> = { components: 'ui,component,hook,lib,item,file,page', blocks: 'block', themes: 'theme', examples: 'example', fonts: 'font', all: '' }
      if (options.query !== undefined || options.limit !== undefined || options.offset !== undefined || !Object.hasOwn(types, options.type)) {
        const type = Object.hasOwn(types, options.type) ? types[options.type] : options.type
        const output = await runSearchFromRegistry(options.query ?? '', {
          ...location(), ...options, type: type || undefined, registries, limit: options.limit ?? 100,
        })
        console.log(output)
        return
      }
      const output = await runListFromRegistry({
        ...(registries.length && { registries }),
        ...location(),
        json: Boolean(options.json),
        type: options.type,
        registry: options.registry,
      })
      console.log(output)
    })

  program
    .command('search')
    .description('Search registry entries')
    .argument('[sources...]', 'Search terms, project namespaces or registry URLs or owner/repository[#ref]')
    .option('-q, --query <query>', 'Search by item name or description')
    .option('-t, --type <types>', 'Filter by comma-separated ui, component, hook, lib, item, file, page, example, block, base, style, font or theme types')
    .option('-l, --limit <number>', 'Page size', Number)
    .option('-o, --offset <number>', 'Number of matches to skip', Number)
    .option('--json', 'Output search results and pagination as JSON')
    .option('--registry <registry>', 'Registry source (builtin, @namespace, owner/repository[#ref] or URL)')
    .action(async (sources: string[], options) => {
      const isAddress = (value: string) => /^@[\w-]+$|^(?:https?|file):\/\//.test(value) ||
        (!getBuiltinBlock(value) && parseGitHubRegistry(value) !== undefined)
      const registries = sources.filter(isAddress)
      const query = sources.filter(value => !isAddress(value)).join(' ') || undefined
      const output = await runSearchFromRegistry(options.query ?? query ?? '', {
        ...(registries.length && { registries }),
        ...location(),
        registry: options.registry,
        ...(options.type !== undefined && { type: options.type }),
        ...(options.json && { json: true }),
        ...(options.limit !== undefined ? { limit: options.limit } : query === undefined ? { limit: 100 } : {}),
        ...(options.offset !== undefined && { offset: options.offset }),
      })
      console.log(output.length === 0 ? 'No registry entries matched the query.' : output)
    })

  const blocks = program.command('blocks').description('Manage registry blocks')

  blocks
    .command('add')
    .description('Install one or more blocks')
    .argument('<blocks...>', 'Block names, e.g. auth/login-form')
    .option('--overwrite', 'Overwrite conflicting files')
    .option('--skip-install', 'Skip dependency installation')
    .option('--dry-run', 'Preview changes without writing files')
    .action(async (blockNames: string[], options) => {
      await runBlocksInstall({
        ...location(),
        blocks: blockNames,
        overwrite: Boolean(options.overwrite),
        skipInstall: Boolean(options.skipInstall),
        dryRun: Boolean(options.dryRun),
      })
    })

  blocks
    .command('list')
    .description('List available blocks')
    .action(async () => {
      console.log(await runListFromRegistry({ ...location(), type: 'blocks' }))
    })

  const theme = program.command('theme').description('Manage registry themes')

  theme
    .command('apply')
    .description('Install and register one or more themes')
    .argument('<themes...>', 'Theme names, e.g. theme-slate')
    .option('--overwrite', 'Overwrite conflicting files')
    .option('--dry-run', 'Preview changes without writing files')
    .action(async (themes: string[], options) => {
      await runThemeApply({
        ...location(),
        themes,
        overwrite: Boolean(options.overwrite),
        dryRun: Boolean(options.dryRun),
      })
    })

  theme
    .command('list')
    .description('List available themes')
    .action(async () => {
      console.log(await runListFromRegistry({ ...location(), type: 'themes' }))
    })

  await program.parseAsync(argv)
}
