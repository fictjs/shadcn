import { readdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { javascriptPath, transformJsx } from '../../packages/registry/src/javascript'
import { readJsonFile, readTextIfExists, upsertTextFile, writeJsonFile } from '../core/io'

// This only runs in the empty staging directory after the starter has been
// created and before the first registry file or user-provided item is added.
export async function javascriptStarter(root: string) {
  for (const file of await readdir(root, { recursive: true })) {
    const target = javascriptPath(file)
    if (file === target) continue
    const absolute = path.join(root, file)
    const source = await readTextIfExists(absolute)
    if (source === null) continue
    let content = transformJsx(source, { file })
    if (file === 'vitest.config.ts') content = content.replace('test/**/*.test.ts', 'test/**/*.test.js')
    await upsertTextFile(root, target, content)
    await rm(absolute)
  }
  const html = await readTextIfExists(path.join(root, 'index.html'))
  if (html) {
    const entry = html.replace('/src/main.tsx', '/src/main.jsx').replace('/src/entry-client.ts', '/src/entry-client.js')
    await upsertTextFile(root, 'index.html', entry)
  }
  const eslint = await readTextIfExists(path.join(root, 'eslint.config.js'))
  if (eslint) {
    const config = "import globals from 'globals'\n" + eslint.replace("files: ['src/components/**/*.tsx', 'src/lib/**/*.tsx']", "files: ['src/components/**/*.jsx', 'src/lib/**/*.jsx']")
      .replace('  prettier,', `  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  prettier,`)
    await upsertTextFile(root, 'eslint.config.js', config)
  }

  const ts = path.join(root, 'tsconfig.json')
  const config = await readJsonFile<{ compilerOptions: Record<string, unknown>; include: string[] }>(ts)
  config.compilerOptions.allowJs = true
  config.include = config.include.map(javascriptPath)
  await writeJsonFile(path.join(root, 'jsconfig.json'), config)
  await rm(ts)

  const manifest = path.join(root, 'package.json')
  const pkg = await readJsonFile<{ scripts: { typecheck: string }; devDependencies: Record<string, string> }>(manifest)
  if (eslint) pkg.devDependencies.globals = '^16.2.0'
  pkg.scripts.typecheck = pkg.scripts.typecheck.replace('tsc --noEmit', 'tsc --noEmit -p jsconfig.json')
  await writeJsonFile(manifest, pkg)
}
