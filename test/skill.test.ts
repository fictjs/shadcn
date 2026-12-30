import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { expect, it } from 'vitest'

it('counts direct imports in a Fict showcase using project resolution and excluding type-only imports', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-skill-'))
  const script = path.resolve('skills/fictcn/scripts/showcase-coverage.mjs')
  const write = (name: string, data: string) => writeFile(path.join(cwd, name), data)
  try {
    await mkdir(path.join(cwd, 'node_modules'))
    const ts = createRequire(import.meta.url).resolve('typescript/package.json')
    await symlink(path.dirname(ts), path.join(cwd, 'node_modules/typescript'), 'junction')
    await mkdir(path.join(cwd, 'src/ui/nested'), { recursive: true })
    await mkdir(path.join(cwd, 'src/demo'))
    await write('tsconfig.json', JSON.stringify({
      compilerOptions: { paths: { '~/*': ['./src/*'] }, moduleResolution: 'bundler', module: 'ESNext', jsx: 'preserve' },
    }))
    for (const name of ['button', 'nested/dialog', 'link', 'alert', 'menu', 'nested/input']) {
      await write('src/ui/' + name + '.tsx', 'export const Item = () => <button />')
    }
    await write('src/ui/types.d.ts', 'export type Size = string')
    await write('src/demo/page.tsx', [
      "import {\n  Item,\n} from '~/ui/button'",
      "import type { Item as Link } from '~/ui/link'",
      "import { type Item as Menu } from '~/ui/menu'",
      "const input = import('~/ui/nested/input')",
      "// import { Item as Alert } from '~/ui/alert'",
    ].join('\n'))
    await write('src/example.tsx', "import {Item} from './ui/nested/dialog'")
    const report = JSON.parse(execFileSync(process.execPath,
      [script, 'src/ui', 'src/demo', 'src/demo/page.tsx', 'src/example.tsx'], { cwd, encoding: 'utf8' }))
    expect(report).toEqual({ components: 6, files: 2, imported: 3, missing: ['alert.tsx', 'link.tsx', 'menu.tsx'] })
  } finally {
    await rm(cwd, { force: true, recursive: true })
  }
})

it('uses jsconfig aliases in a JavaScript app nested under a TypeScript workspace', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-skill-js-'))
  const app = path.join(cwd, 'apps/web')
  const script = path.resolve('skills/fictcn/scripts/showcase-coverage.mjs')
  try {
    await mkdir(path.join(cwd, 'node_modules'))
    const ts = createRequire(import.meta.url).resolve('typescript/package.json')
    await symlink(path.dirname(ts), path.join(cwd, 'node_modules/typescript'), 'junction')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{"paths":{"@/*":["./workspace/*"]}}}')
    await mkdir(path.join(app, 'src/ui'), { recursive: true })
    await writeFile(path.join(app, 'jsconfig.json'), JSON.stringify({
      compilerOptions: { paths: { '@/*': ['./src/*'] }, moduleResolution: 'bundler', module: 'ESNext', jsx: 'preserve' },
    }))
    await writeFile(path.join(app, 'src/ui/button.jsx'), 'export const Button = () => <button />')
    await writeFile(path.join(app, 'src/demo.jsx'), "import { Button } from '@/ui/button'")
    const report = JSON.parse(execFileSync(process.execPath, [script, 'src/ui', 'src/demo.jsx'],
      { cwd: app, encoding: 'utf8' }))
    expect(report).toEqual({ components: 1, files: 1, imported: 1, missing: [] })
  } finally {
    await rm(cwd, { force: true, recursive: true })
  }
})
