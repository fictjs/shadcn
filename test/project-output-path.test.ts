import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { runAdd, runInit } from '../src'
import { resolvePathWithinRoot, upsertTextFile } from '../src/core/io'

describe('generated file destinations', () => {
  it('permits symlinks inside a project but checks linked ancestors and new files before writing', async () => {
    const parent = await mkdtemp(path.join(tmpdir(), 'fictcn-linked-'))
    const root = path.join(parent, 'project')
    const content = path.join(root, 'files')
    const cwd = path.join(parent, 'worktree')
    try {
      await mkdir(content, { recursive: true })
      await symlink(root, cwd, 'junction')
      await symlink(content, path.join(root, '..generated'), 'junction')
      await upsertTextFile(cwd, '..generated/ui/button.tsx', 'safe')
      expect(await readFile(path.join(content, 'ui/button.tsx'), 'utf8')).toBe('safe')

      await writeFile(path.join(root, 'package.json'), '{}')
      await runInit({ cwd, skipInstall: true })
      await symlink(parent, path.join(root, 'src/components'), 'junction')
      await expect(runAdd({ cwd, components: ['button'], overwrite: true, skipInstall: true }))
        .rejects.toThrow(/escapes project root/)
      await expect(readFile(path.join(parent, 'ui/button.tsx'))).rejects.toMatchObject({ code: 'ENOENT' })
      expect(() => resolvePathWithinRoot(cwd, '../other')).toThrow(/escapes project root/)
    } finally {
      await rm(parent, { recursive: true, force: true })
    }
  })
})
