import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { parse } from 'jsonc-parser'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { main } from '../src/cli/main'
import { runMcpInit } from '../src/commands/mcp-init'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const write = (file: string, text: string) => writeFile(path.join(cwd, file), text)

beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-client-'))
  await write('package.json', '{}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it.each([
  ['claude', '.mcp.json', 'mcpServers'],
  ['cursor', '.cursor/mcp.json', 'mcpServers'],
  ['vscode', '.vscode/mcp.json', 'servers'],
  ['opencode', 'opencode.json', 'mcp'],
])('initializes %s without replacing other project tools or comments', async (client, file, group) => {
  const options = { cwd, client, silent: true }
  const preview = await runMcpInit({ ...options, dryRun: true })
  expect(preview.files).toEqual([file])
  expect(preview.dependencies).toEqual(['@fictjs/shadcn@latest'])
  expect(await readdir(cwd)).toEqual(['package.json'])
  await mkdir(path.join(cwd, path.dirname(file)), { recursive: true })
  await write(file, '{\n  // preserve\n  "' + group + '": { "demo": { "args": ["a"] } },\n}\n')
  await main(['node', 'fictcn', 'mcp', 'init', '--client', client, '--skip-install', '-s', '--cwd', cwd])
  const text = await read(file)
  expect(text).toContain('// preserve')
  const config = parse(text)
  expect(config[group].demo.args).toEqual(['a'])
  const args = ['-y', '@fictjs/shadcn@latest', 'mcp']
  expect(config[group].fictcn).toEqual(client === 'opencode'
    ? { type: 'local', command: ['npx', ...args], enabled: true }
    : { command: 'npx', args })
  if (client === 'opencode') expect(config.$schema).toBe('https://opencode.ai/config.json')
  expect((await runMcpInit({ ...options, skipInstall: true })).files).toEqual([])
  expect(await read(file)).toBe(text)
})

it('handles local installs and preserves custom server registration until explicitly replaced', async () => {
  await write('package.json', '{"devDependencies":{"@fictjs/shadcn":"workspace:*"}}')
  const file = '.mcp.json'
  const job = { cwd, client: 'claude', silent: true }
  const current = '{"mcpServers":{"fictcn":{"command":"custom"}}}'
  await write(file, current)
  await expect(runMcpInit(job)).rejects.toThrow('--force')
  expect(await read(file)).toBe(current)
  expect((await runMcpInit({ ...job, force: true })).dependencies).toEqual([])
  expect(parse(await read(file)).mcpServers.fictcn.args).toEqual(['--no-install', 'fictcn', 'mcp'])
  await write(file, '{ invalid')
  await expect(runMcpInit({ ...job, force: true })).rejects.toThrow('Invalid')
  expect(await read(file)).toBe('{ invalid')
})

it('prints a Codex snippet without writing user or project configuration', async () => {
  const result = await runMcpInit({ cwd, client: 'codex', skipInstall: true, silent: true })
  expect(result.snippet).toContain('[mcp_servers.fictcn]')
  expect(result.files).toEqual([])
  expect(await readdir(cwd)).toEqual(['package.json'])
})

it('rejects unknown clients and symlinks outside the project', async () => {
  await expect(runMcpInit({ cwd, client: 'constructor' })).rejects.toThrow('--client')
  await symlink(path.dirname(cwd), path.join(cwd, '.cursor'), 'junction')
  await expect(runMcpInit({ cwd, client: 'cursor', skipInstall: true })).rejects.toThrow('escapes project root')
})
