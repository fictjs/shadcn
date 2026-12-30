import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { copyExamples } from '../scripts/lib/copy-examples.mjs'

it('refreshes offline examples after registry changes without needing another CLI build', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'fictcn-catalog-'))
  try {
    const source = path.join(root, 'apps/v4/public/r/fict')
    const output = path.join(root, 'dist/examples')
    await mkdir(source, { recursive: true })
    for (const name of ['previous-demo', 'new-demo']) {
      const items = [{ name, type: 'registry:example' }, { name: 'button', type: 'ui-component' }]
      await writeFile(path.join(source, 'index.json'), JSON.stringify(items))
      await writeFile(path.join(source, name + '.json'), JSON.stringify(items[0]))
      await copyExamples(root)
      expect((await readdir(output)).sort()).toEqual(['index.json', name + '.json'].sort())
      expect(JSON.parse(await readFile(path.join(output, 'index.json'), 'utf8'))).toEqual(items)
    }
    const lastIndex = await readFile(path.join(output, 'index.json'), 'utf8')
    await writeFile(path.join(source, 'index.json'), '[{"name":"missing","type":"registry:example"}]')
    await expect(copyExamples(root)).rejects.toMatchObject({ code: 'ENOENT' })
    expect(await readFile(path.join(output, 'index.json'), 'utf8')).toEqual(lastIndex)
    expect(await readdir(output)).toContain('new-demo.json')
    await writeFile(path.join(source, 'index.json'), '[{"name":"../x","type":"registry:example"}]')
    await expect(copyExamples(root)).rejects.toThrow(/Invalid example/)
    expect(await readdir(output)).toContain('new-demo.json')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
