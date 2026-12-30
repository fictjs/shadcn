import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

import { main } from '../src/cli/main'
import { decodePresetCode, listPresets, resolveProjectPreset } from '../src/commands/preset'
import { configureDesign } from '../packages/styles/src/design'

describe('preset CLI', () => {
  it('decodes legacy codes and prints local Create links without trusting incoming hosts', async () => {
    expect(listPresets()).toHaveLength(8)
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      await main(['node', 'fictcn', 'preset', 'decode', 'a0', '--json'])
      expect(JSON.parse(log.mock.calls.at(-1)![0])).toMatchObject({
        code: 'a0', version: 'a', derived: ['chartColor'], values: { chartColor: 'blue' },
      })
      await main(['node', 'fictcn', 'preset', 'url', 'https://example.com/?preset=b0&token=test'])
      expect(log).toHaveBeenLastCalledWith('https://fictjs.github.io/shadcn/create?preset=b0')
      await main(['node', 'fictcn', 'preset', 'list', '--json'])
      expect(JSON.parse(log.mock.calls.at(-1)![0])).toEqual(listPresets())
      expect(() => decodePresetCode('https://example.com/?preset=oops')).toThrow()
    } finally {
      log.mockRestore()
    }
  })

  it('distinguishes partial settings from complete codes and includes flags in shared URLs', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-code-'))
    try {
      await writeFile(path.join(cwd, 'package.json'), '{}')
      expect(await resolveProjectPreset(cwd)).toBeNull()
      const original = configureDesign({ style: 'nova' }, { preset: 'sera', pointer: true, rtl: true })
      const config = path.join(cwd, 'fictcn.json')
      await writeFile(config, JSON.stringify(original))
      const report = await resolveProjectPreset(cwd)
      expect(report?.derived).toEqual([])
      const log = vi.spyOn(console, 'log').mockImplementation(() => {})
      try {
        for (const command of ['resolve', 'info', 'current']) {
          await main(['node', 'fictcn', 'preset', command, '--cwd', cwd, '--json'])
          expect(JSON.parse(log.mock.calls.at(-1)![0])).toEqual(report)
        }
      } finally {
        log.mockRestore()
      }
      expect(configureDesign({ style: 'mira' }, { preset: report!.url })).toEqual(original)
      expect(configureDesign({ style: 'mira' }, { preset: report!.url, rtl: false }).design?.rtl).toBe(false)
      await writeFile(config, JSON.stringify({ style: 'mira', design: { radius: 'small' } }))
      const partial = await resolveProjectPreset(cwd)
      expect(partial?.derived).toContain('font')
      expect(partial?.derived).not.toContain('radius')
      expect(partial?.values.radius).toBe('small')
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  })
})
