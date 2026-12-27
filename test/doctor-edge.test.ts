import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { describe, expect, it, vi } from 'vitest'

import { DEV_DEPENDENCIES, LOCK_FILE, RUNTIME_DEPENDENCIES } from '../src/core/constants'
import { runDoctor } from '../src/commands/doctor'

describe('runDoctor edge coverage', () => {
  it('returns ok=true and prints success message for healthy setup', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-healthy-'))
    await mkdir(path.join(cwd, 'src/styles'), { recursive: true })
    await writeFile(
      path.join(cwd, 'package.json'),
      `${JSON.stringify(
        {
          name: 'sandbox',
          dependencies: {
            ...Object.fromEntries(RUNTIME_DEPENDENCIES.map(name => [name, '1.0.0'])),
            '@fictjs/radix-ui': '^0.4.0',
          },
          peerDependencies: { fict: '^0.39.0' },
          devDependencies: Object.fromEntries(DEV_DEPENDENCIES.map(name => [name, '1.0.0'])),
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tsconfig.json'),
      '{"compilerOptions":{"baseUrl":".","paths":{"@/*":["src/*"]}}}\n',
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'src/styles/globals.css'),
      '@tailwind base;\n/* @fictcn tokens:start */\n:root {}\n/* @fictcn tokens:end */\n',
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tailwind.config.ts'),
      "import animate from 'tailwindcss-animate'\nexport default { content: ['./src/components/ui/**/*.{ts,tsx}','./src/components/blocks/**/*.{ts,tsx}','./src/lib/**/*.{ts,tsx}'], plugins: [animate] }\n",
      'utf8',
    )

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const result = await runDoctor(cwd)
    const logs = logSpy.mock.calls.flat().join('\n')
    logSpy.mockRestore()

    expect(result.ok).toBe(true)
    expect(result.issues).toEqual([])
    expect(logs).toContain('Doctor check passed.')
  })

  it('detects missing Fict and incompatible declared package ranges without guessing workspace versions', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-versions-'))
    const packageFile = path.join(cwd, 'package.json')
    await writeFile(packageFile, JSON.stringify({ dependencies: { '@fictjs/radix-ui': '^0.4.0' } }))
    const missing = await runDoctor(cwd)
    expect(missing.issues).toContainEqual(expect.objectContaining({
      code: 'missing-dependency', message: expect.stringContaining('fict@^0.39.0'),
    }))

    await writeFile(packageFile, JSON.stringify({
      dependencies: { fict: '^0.38.0', '@fictjs/runtime': '0.38.1', '@fictjs/radix-ui': '~0.3.4' },
      devDependencies: { '@fictjs/vite-plugin': 'workspace:*' },
    }))
    const result = await runDoctor(cwd)
    const messages = result.issues.filter(issue => issue.code === 'incompatible-dependency').map(issue => issue.message)
    expect(messages).toHaveLength(3)
    expect(messages.join(' ')).toContain('fict >=0.39.0')
    expect(messages.join(' ')).toContain('@fictjs/runtime >=0.39.0')
    expect(messages.join(' ')).toContain('@fictjs/radix-ui >=0.4.0')
  })

  it('reports missing tsconfig, globals css, and tailwind config', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-missing-files-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runDoctor(cwd)

    expect(result.issues.some(issue => issue.code === 'missing-tsconfig')).toBe(true)
    expect(result.issues.some(issue => issue.code === 'missing-globals-css')).toBe(true)
    expect(result.issues.some(issue => issue.code === 'missing-tailwind-config')).toBe(true)
  })

  it('reports missing-config when fictcn.json is absent', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-missing-config-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'missing-config')).toBe(true)
  })

  it('reports file-registry warning for file:// registry sources', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-file-registry-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: pathToFileURL(path.join(tmpdir(), 'registry-index.json')).toString(),
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'file-registry' && issue.level === 'warning')).toBe(true)
  })

  it('reports cross-origin registry file warning when env override is enabled', async () => {
    const original = process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES
    process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES = '1'

    try {
      const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-cross-origin-env-'))
      await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
      await writeFile(
        path.join(cwd, 'fictcn.json'),
        `${JSON.stringify(
          {
            $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
            version: 1,
            style: 'tailwind-css-vars',
            componentsDir: 'src/components/ui',
            libDir: 'src/lib',
            css: 'src/styles/globals.css',
            tailwindConfig: 'tailwind.config.ts',
            registry: 'https://example.com/registry.json',
            aliases: {
              base: '@',
            },
          },
          null,
          2,
        )}\n`,
        'utf8',
      )

      const result = await runDoctor(cwd)
      expect(
        result.issues.some(issue => issue.code === 'cross-origin-registry-files' && issue.level === 'warning'),
      ).toBe(true)
    } finally {
      if (original === undefined) {
        delete process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES
      } else {
        process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES = original
      }
    }
  })

  it('reports tsconfig parse warning for invalid JSONC payloads', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-tsconfig-invalid-'))
    await mkdir(path.join(cwd, 'src/styles'), { recursive: true })
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(path.join(cwd, 'tsconfig.json'), '{ invalid json }\n', 'utf8')
    await writeFile(
      path.join(cwd, 'src/styles/globals.css'),
      '@tailwind base;\n/* @fictcn tokens:start */\n:root {}\n/* @fictcn tokens:end */\n',
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tailwind.config.ts'),
      "import animate from 'tailwindcss-animate'\nexport default { content: ['./src/components/ui/**/*.{ts,tsx}','./src/components/blocks/**/*.{ts,tsx}','./src/lib/**/*.{ts,tsx}'], plugins: [animate] }\n",
      'utf8',
    )

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'tsconfig-parse')).toBe(true)
  })

  it('reports package-json-parse warning for invalid package.json payloads', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-package-json-invalid-'))
    await writeFile(path.join(cwd, 'package.json'), '{ invalid json }\n', 'utf8')

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'package-json-parse' && issue.level === 'warning')).toBe(true)
  })

  it('reports invalid-lock when lock file structure is malformed', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-invalid-lock-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(cwd, LOCK_FILE),
      `${JSON.stringify(
        {
          version: 1,
          registry: 'builtin',
          components: [],
          blocks: {},
          themes: {},
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'invalid-lock' && issue.level === 'error')).toBe(true)
  })

  it('reports alias-paths when tsconfig paths are present but missing the expected alias', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-alias-missing-'))
    await mkdir(path.join(cwd, 'src/styles'), { recursive: true })
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tsconfig.json'),
      '{"compilerOptions":{"baseUrl":".","paths":{"~/*":["src/*"]}}}\n',
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'src/styles/globals.css'),
      '@tailwind base;\n/* @fictcn tokens:start */\n:root {}\n/* @fictcn tokens:end */\n',
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tailwind.config.ts'),
      "import animate from 'tailwindcss-animate'\nexport default { content: ['./src/components/ui/**/*.{ts,tsx}','./src/components/blocks/**/*.{ts,tsx}','./src/lib/**/*.{ts,tsx}'], plugins: [animate] }\n",
      'utf8',
    )

    const result = await runDoctor(cwd)
    expect(result.issues.some(issue => issue.code === 'alias-paths')).toBe(true)
  })

  it('flags missing tailwind animate plugin and missing token block', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-missing-plugin-'))
    await mkdir(path.join(cwd, 'src/styles'), { recursive: true })
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(
      path.join(cwd, 'fictcn.json'),
      `${JSON.stringify(
        {
          $schema: 'https://fict.js.org/schemas/fictcn.schema.json',
          version: 1,
          style: 'tailwind-css-vars',
          componentsDir: 'src/components/ui',
          libDir: 'src/lib',
          css: 'src/styles/globals.css',
          tailwindConfig: 'tailwind.config.ts',
          registry: 'builtin',
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(cwd, 'tsconfig.json'),
      '{"compilerOptions":{"baseUrl":".","paths":{"@/*":["src/*"]}}}\n',
      'utf8',
    )
    await writeFile(path.join(cwd, 'src/styles/globals.css'), '@tailwind base;\n', 'utf8')
    await writeFile(
      path.join(cwd, 'tailwind.config.ts'),
      "export default { content: ['./src/components/ui/**/*.{ts,tsx}','./src/components/blocks/**/*.{ts,tsx}','./src/lib/**/*.{ts,tsx}'], plugins: [] }\n",
      'utf8',
    )

    const result = await runDoctor(cwd)

    expect(result.issues.some(issue => issue.code === 'missing-css-tokens')).toBe(true)
    expect(result.issues.some(issue => issue.code === 'tailwind-plugin')).toBe(true)
  })
})
