// Usage: node scripts/snapshot-react-registry.mjs /path/to/shadcn-ui/ui
// Read source files as syntax only. Never run code from the reference checkout.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { argv } from 'node:process'
import { URL } from 'node:url'
import { registrySymbols } from './lib/registry-symbols.mjs'

if (!argv[2]) throw new Error('Pass a local shadcn-ui/ui checkout.')
const root = path.resolve(argv[2])
const registry = path.join(root, 'apps/v4/registry')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
const bases = ['bases/radix', 'bases/base', 'bases/aria', 'bases/ui-sdk', 'new-york-v4']
const modules = new Map()
const blocks = new Set()
for (const base of bases) {
  const baseDir = path.join(registry, base)
  for (const folder of ['ui', 'hooks', 'lib']) {
    const dir = path.join(baseDir, folder)
    for (const file of readdirSync(dir).sort()) {
      if (file.startsWith('_') || !/\.tsx?$/.test(file)) continue
      const name = path.parse(file).name
      const code = readFileSync(path.join(dir, file), 'utf8')
      const names = modules.get(name) ?? new Set()
      for (const symbol of registrySymbols(file, code)) names.add(symbol)
      modules.set(name, names)
    }
  }
  for (const file of readdirSync(path.join(baseDir, 'blocks'), { withFileTypes: true })) {
    if (file.isDirectory() && !file.name.startsWith('_')) blocks.add(file.name)
  }
}

const charts = readdirSync(path.join(registry, 'new-york-v4/charts'))
  .filter(file => /^chart-.+\.tsx$/.test(file))
  .map(file => path.parse(file).name)
  .sort()
const snapshot = {
  charts,
  revision,
  bases,
  modules: Object.fromEntries([...modules.keys()].sort().map(key => [key, [...modules.get(key)].sort()])),
  blocks: [...blocks].sort(),
}
const output = new URL('../test/fixtures/react-registry.json', import.meta.url)
writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n')
