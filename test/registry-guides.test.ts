import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { runAdd, runDiff, runInit, runView } from '../src'
import { runAddPreview } from '../src/commands/add-preview'
import { buildRegistry, registryItemSchema, validateRegistry } from '../src/registry-api'

const guide = (file: string) => readFile('apps/v4/content/docs/registry/' + file + '.mdx', 'utf8')
const json = (text: string) => [...text.matchAll(/```json\n([\s\S]*?)\n```/g)].map(match => JSON.parse(match[1]))

it('builds and installs the exact first registry tutorial in a sibling project', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'fictcn-guide-'))
  const registry = path.join(root, 'studio-registry')
  const cwd = path.join(root, 'app')
  try {
    await mkdir(registry)
    await mkdir(cwd)
    const page = await guide('getting-started')
    const module = page.match(/```tsx\n([\s\S]*?)\n```/)![1] + '\n'
    await writeFile(path.join(registry, 'registry.json'), JSON.stringify(json(page)[0]))
    await writeFile(path.join(registry, 'status-pill.tsx'), module)
    expect(await validateRegistry({ cwd: registry })).toMatchObject({ valid: true, items: 1 })
    const plan = await buildRegistry({ cwd: registry, dryRun: true })
    await expect(readFile(plan.files[0])).rejects.toMatchObject({ code: 'ENOENT' })
    expect(await buildRegistry({ cwd: registry })).toEqual(plan)
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await runInit({ cwd, skipInstall: true, silent: true })
    const [address] = page.match(/\.{2}\/studio-registry\/public\/r\/status-pill\.json/)!
    const [item] = await runView({ cwd, items: [address] })
    expect(item.name).toBe('status-pill')
    const options = { cwd, components: [address], skipInstall: true, silent: true }
    const file = path.join(cwd, 'src/components/ui/status-pill.tsx')
    expect(await runAddPreview({ ...options, diff: true })).toContain('export function StatusPill')
    await expect(readFile(file)).rejects.toMatchObject({ code: 'ENOENT' })
    await runAdd(options)
    expect(await readFile(file, 'utf8')).toBe(module)
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

it('checks the root, include fragment and item settings from the registry references', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-registry-guides-'))
  try {
    const [root, forms] = json(await guide('registry-json'))
    const [item] = json(await guide('registry-item-json'))
    expect(registryItemSchema.parse(item)).toMatchObject(item)
    await writeFile(path.join(cwd, 'registry.json'), JSON.stringify(root))
    for (const folder of ['forms', 'reports']) {
      const dir = path.join(cwd, folder)
      await mkdir(dir)
      const name = folder === 'forms' ? 'contact-form' : 'report-summary'
      await writeFile(path.join(dir, 'registry.json'), JSON.stringify(forms).replaceAll('contact-form', name))
      await writeFile(path.join(dir, name + '.tsx'), 'export default () => <div />')
    }
    expect(await validateRegistry({ cwd })).toMatchObject({ valid: true, items: 3, registryFiles: 3 })
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
