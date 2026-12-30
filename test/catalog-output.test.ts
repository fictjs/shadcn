import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { publishFiles } from '../scripts/lib/catalog-output.mjs'

it('keeps the previous catalog readable on staging errors and removes only retired items', async () => {
  const project = await mkdtemp(path.join(tmpdir(), 'fictcn-output-'))
  try {
    const home = path.join(project, 'fict')
    const index = path.join(home, 'index.json')
    const stable = path.join(home, 'button.json')
    const removed = path.join(home, 'auth', 'login.json')
    const next = path.join(home, 'auth', 'register.json')
    const retained = path.join(home, 'extra.json')
    const unrelated = path.join(project, 'outside.json')
    const original = JSON.stringify([{ name: 'button' }, { name: 'auth/login' }, { name: '../outside' }])
    publishFiles(new Map([[stable, '{}'], [removed, '{}'], [index, original]]), home)
    await writeFile(retained, '{}')
    await writeFile(unrelated, '{}')
    const before = await stat(stable)
    const invalid = path.join(home, 'directory.json')
    await mkdir(invalid)
    const update = JSON.stringify([{ name: 'button' }, { name: 'auth/register' }])
    expect(() => publishFiles(new Map([[stable, '{"changed":true}'], [invalid, '{}'], [index, update]]), home)).toThrow()
    expect(await readFile(index, 'utf8')).toBe(original)
    expect(await readFile(stable, 'utf8')).toBe('{}')
    expect(await readFile(removed, 'utf8')).toBe('{}')
    expect((await readdir(home)).filter(file => file.endsWith('.tmp'))).toEqual([])

    publishFiles(new Map([[stable, '{}'], [next, '{}'], [index, update]]), home)
    expect(await readFile(index, 'utf8')).toBe(update)
    expect(await stat(stable)).toMatchObject({ ino: before.ino, mtimeMs: before.mtimeMs })
    expect(await readdir(path.dirname(removed))).toEqual(['register.json'])
    expect(await readFile(retained, 'utf8')).toBe('{}')
    expect(await readFile(unrelated, 'utf8')).toBe('{}')
    await writeFile(index, '{')
    publishFiles(new Map([[next, '{}'], [index, update]]), home)
    expect(await readFile(index, 'utf8')).toBe(update)
  } finally {
    await rm(project, { recursive: true, force: true })
  }
})
