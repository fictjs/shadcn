import { readdir } from 'node:fs/promises'
import path from 'node:path'
import semver from 'semver'

import { projectLanguageConfig } from './language'
import { exists, readJsonFile, readJsoncFile, readTextIfExists, resolvePathWithinRoot } from './io'

type Manifest = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }
type Tsconfig = { compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> } }

// Kit resolves ~/ from appRoot in both the server and the client. Only
// recognize its src scaffold, never execute project configuration at init.
export async function detectKitProject(root: string) {
  const file = (name: string) => resolvePathWithinRoot(root, name)
  if (!(await readdir(root)).some(name => /^fict\.config\.[cm]?[jt]s$/.test(name))) return
  const manifest = await readJsonFile<Manifest>(file('package.json'))
  if (!manifest.dependencies?.['@fictjs/kit'] && !manifest.devDependencies?.['@fictjs/kit']) return
  const entryFile = await exists(file('src/entry-client.ts')) ? 'src/entry-client.ts' : 'src/entry-client.js'
  const entry = await readTextIfExists(file(entryFile))
  if (!entry || !/^import\s+['"]virtual:fict-kit\/entry-client['"];?\s*$/m.test(entry)) return

  const config = file(await projectLanguageConfig(root, entryFile.endsWith('.ts')))
  if (await exists(config)) {
    const { compilerOptions } = await readJsoncFile<Tsconfig>(config)
    const paths = compilerOptions?.paths?.['~/*']
    if (paths && (paths.length !== 1 || path.resolve(root, compilerOptions?.baseUrl ?? '.', paths[0]!) !== path.resolve(root, 'src/*'))) {
      throw new Error('Kit expects ~/* to resolve to src/*. Specify your aliases in fictcn.json before running init.')
    }
  }

  const version = manifest.devDependencies?.tailwindcss ?? manifest.dependencies?.tailwindcss
  if (version && semver.validRange(version) && semver.subset(version, '^3.0.0')) {
    // Only replace the untouched create-fict --tailwind v3 scaffold. The
    // client already imports this CSS file, so keep that import and path.
    for (const [name, source] of Object.entries(kitTailwind3)) {
      const current = await readTextIfExists(file(name))
      if (current?.replaceAll('\r\n', '\n').trim() !== source) {
        throw new Error(`Custom Kit file ${name}. Upgrade to Tailwind CSS 4 and @tailwindcss/postcss before running init.`)
      }
    }
    return { entryFile, client: null, needsImport: !/^\s*import\s+['"]\.\/styles\.css['"]/m.test(entry), upgradeTailwind: true }
  }

  const original = /^import\s+['"]virtual:fict-kit\/entry-client['"];?$/.test(entry.trim())
  const newline = entry.includes('\r\n') ? '\r\n' : '\n'
  return {
    entryFile,
    upgradeTailwind: false,
    client: original ? "import './styles/globals.css'" + newline + entry : null,
    needsImport: !original && !/^\s*import\s+['"]\.\/styles\/globals\.css['"]/m.test(entry),
  }
}

const kitTailwind3 = {
  'src/styles.css': `@tailwind base;
@tailwind components;
@tailwind utilities;`,
  'postcss.config.cjs': `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`,
  'tailwind.config.ts': `import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}

export default config`,
}
