import { mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { runView } from '../src'

it('previews exactly the website source and package requirements without initializing a project', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-view-'))
  const items = ['chart-example', 'select', 'use-mobile', 'chart-area-default', 'theme-slate']
  const payload = await runView({ cwd, items })
  expect(payload.map(item => item.name)).toEqual(items)
  for (const item of payload) {
    const source = await readFile(path.resolve('apps/v4/public/r/fict', item.name + '.json'), 'utf8')
    expect(item).toEqual(JSON.parse(source))
  }
  expect(await readdir(cwd)).toEqual([])
})

it('can preview an installation graph in the configured project layout', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-view-'))
  await writeFile(path.join(cwd, 'package.json'), '{}')
  await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({
    componentsDir: 'app/ui', libDir: 'app/shared', aliases: { base: '~' },
  }))
  const items = await runView({ cwd, items: ['select', 'button-group-example'], dependencies: true })
  expect(items.filter(item => item.name === 'direction')).toHaveLength(1)
  expect(items.find(item => item.name === 'select')?.files[0].content).toContain('~/app/ui/direction')
  expect(items.at(-1)?.files[0].path).toBe('app/examples/button-group-example.tsx')
  expect((await readdir(cwd)).sort()).toEqual(['fictcn.json', 'package.json'])
  await expect(runView({ cwd, items: ['toString'] })).rejects.toThrow('Unknown registry entry')
})
