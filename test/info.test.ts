import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { runInfo } from '../src'

it('reads project info without connecting to the registry or displaying its credentials', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-info-'))
  await writeFile(path.join(cwd, 'package.json'), '{"name":"hello","dependencies":{"fict":"0.40.0"}}')
  await writeFile(path.join(cwd, 'pnpm-lock.yaml'), '')
  const file = path.join(cwd, 'fictcn.json')
  const config = JSON.stringify({ registry: 'https://owner:access@example.org/private?key=sensitive', componentsDir: 'kit/ui' })
  await writeFile(file, config)
  const info = await runInfo(cwd)
  expect(info).toMatchObject({
    project: 'hello', packageManager: 'pnpm', initialized: true, fict: '0.40.0',
    config: { registry: 'https://example.org', blocksDir: 'kit/blocks', examplesDir: 'kit/examples' },
  })
  expect(JSON.stringify(info)).not.toMatch(/sensitive|owner:access/)
  expect(await readFile(file, 'utf8')).toBe(config)
})
