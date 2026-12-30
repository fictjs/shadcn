import path from 'node:path'

import { exists, readJsonFile, readJsoncFile, readTextIfExists, resolvePathWithinRoot } from './io'

type Manifest = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }
type Tsconfig = { compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> } }

// Kit resolves ~/ from appRoot in both the server and the client. Only
// recognize its src scaffold, never execute project configuration at init.
export async function detectKitProject(root: string) {
  const file = (name: string) => resolvePathWithinRoot(root, name)
  if (!await exists(file('fict.config.ts'))) return
  const manifest = await readJsonFile<Manifest>(file('package.json'))
  if (!manifest.dependencies?.['@fictjs/kit'] && !manifest.devDependencies?.['@fictjs/kit']) return
  const entry = await readTextIfExists(file('src/entry-client.ts'))
  if (!entry || !/^import\s+['"]virtual:fict-kit\/entry-client['"];?\s*$/m.test(entry)) return

  if (await exists(file('tsconfig.json'))) {
    const { compilerOptions } = await readJsoncFile<Tsconfig>(file('tsconfig.json'))
    const paths = compilerOptions?.paths?.['~/*']
    if (paths && (paths.length !== 1 || path.resolve(root, compilerOptions?.baseUrl ?? '.', paths[0]!) !== path.resolve(root, 'src/*'))) {
      throw new Error('Kit expects ~/* to resolve to src/*. Specify your aliases in fictcn.json before running init.')
    }
  }

  const original = /^import\s+['"]virtual:fict-kit\/entry-client['"];?$/.test(entry.trim())
  const newline = entry.includes('\r\n') ? '\r\n' : '\n'
  return {
    client: original ? "import './styles/globals.css'" + newline + entry : null,
    needsImport: !original && !/^\s*import\s+['"]\.\/styles\/globals\.css['"]/m.test(entry),
  }
}
