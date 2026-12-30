import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { createInterface } from 'node:readline/promises'
import { parse, type ParseError } from 'jsonc-parser'
import { exists, patchJsonc, readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'

const clients = {
  claude: ['.mcp.json', 'mcpServers'],
  cursor: ['.cursor/mcp.json', 'mcpServers'],
  vscode: ['.vscode/mcp.json', 'servers'],
  opencode: ['opencode.json', 'mcp'],
  codex: [],
} as const

export interface McpInitOptions {
  cwd?: string
  client?: string
  skipInstall?: boolean
  dryRun?: boolean
  force?: boolean
  silent?: boolean
}

async function chooseClient(client?: string): Promise<keyof typeof clients> {
  const names = Object.keys(clients).join(', ')
  if (!client && process.stdin.isTTY) {
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    try {
      client = (await prompt.question('Choose an MCP client (' + names + ') ')).trim().toLowerCase()
    } finally {
      prompt.close()
    }
  }
  if (!client || !Object.hasOwn(clients, client)) throw new Error('Use --client with one of ' + names + '.')
  return client as keyof typeof clients
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

export async function runMcpInit(options: McpInitOptions) {
  const client = await chooseClient(options.client)
  const cwd = path.resolve(options.cwd ?? process.cwd())
  const root = await findProjectRoot(cwd).catch(() => cwd)
  const pkg = resolvePathWithinRoot(root, 'package.json')
  const manifest = !(await exists(pkg)) ? undefined
    : await readJsonFile<{ dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>(pkg)
  const installed = manifest?.dependencies?.['@fictjs/shadcn'] ?? manifest?.devDependencies?.['@fictjs/shadcn']
  const install = !!manifest && !options.skipInstall && !installed
  const args = installed || install ? ['--no-install', 'fictcn', 'mcp'] : ['-y', '@fictjs/shadcn@latest', 'mcp']
  const dependencies = install ? ['@fictjs/shadcn@latest'] : []
  const ensureDependency = async () => {
    if (install && !options.dryRun) {
      await runPackageManagerInstall(await detectPackageManager(root), root, dependencies, true, options.silent)
    }
  }
  // Match the upstream Codex workflow. The user's global configuration stays untouched.
  if (client === 'codex') {
    const snippet = '[mcp_servers.fictcn]\ncommand = "npx"\nargs = ' + JSON.stringify(args)
    await ensureDependency()
    if (!options.silent) console.log('Add this section to your Codex config.toml\n\n' + snippet)
    return { files: [], dependencies, snippet }
  }

  const [file, group] = clients[client]
  const target = resolvePathWithinRoot(root, file)
  const source = await readTextIfExists(target) ?? '{}\n'
  const errors: ParseError[] = []
  const data = parse(source, errors, { allowTrailingComma: true }) as unknown
  if (errors.length || !record(data) || (Object.hasOwn(data, group) && !record(data[group]))) {
    throw new Error('Invalid client configuration in ' + file + '.')
  }
  const existing = (data[group] as Record<string, unknown> | undefined)?.fictcn
  const entry = client === 'opencode'
    ? { type: 'local', command: ['npx', ...args], enabled: true }
    : { command: 'npx', args }
  let next = source
  if (!isDeepStrictEqual(existing, entry)) {
    if (existing !== undefined && !options.force) {
      throw new Error('A different fictcn server already exists in ' + file + '. Use --force to replace that entry.')
    }
    next = patchJsonc(next, [group, 'fictcn'], entry)
  }
  if (client === 'opencode' && !Object.hasOwn(data, '$schema')) {
    next = patchJsonc(next, ['$schema'], 'https://opencode.ai/config.json')
  }
  await ensureDependency()
  const files = next === source ? [] : [file]
  if (!options.dryRun && files.length) await upsertTextFile(root, file, next)
  if (!options.silent) {
    console.log(files.length ? (options.dryRun ? 'Would configure ' : 'Configured ') + file : 'Already configured in ' + file)
    if (dependencies.length && options.dryRun) console.log('Would install ' + dependencies.join(', '))
  }
  return { files, dependencies }
}
