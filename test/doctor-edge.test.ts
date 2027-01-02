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
            '@fictjs/radix-ui': '^0.5.0',
          },
          peerDependencies: { fict: '^0.40.0' },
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
    await writeFile(packageFile, JSON.stringify({ dependencies: { '@fictjs/radix-ui': '^0.5.0' } }))
    const missing = await runDoctor(cwd)
    expect(missing.issues).toContainEqual(expect.objectContaining({
      code: 'missing-dependency', message: expect.stringContaining('fict@^0.40.0'),
    }))

    await writeFile(packageFile, JSON.stringify({
      dependencies: { fict: '^0.39.0', '@fictjs/runtime': '0.39.0', '@fictjs/radix-ui': '~0.4.0' },
      devDependencies: { '@fictjs/vite-plugin': 'workspace:*' },
    }))
    const result = await runDoctor(cwd)
    const messages = result.issues.filter(issue => issue.code === 'incompatible-dependency').map(issue => issue.message)
    expect(messages).toHaveLength(3)
    expect(messages.join(' ')).toContain('fict >=0.40.0')
    expect(messages.join(' ')).toContain('@fictjs/runtime >=0.40.0')
    expect(messages.join(' ')).toContain('@fictjs/radix-ui >=0.5.0')
  })

  it('checks optional Fict tools and Hooks only when the built-in consumer declares them', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-toolchain-'))
    const packageFile = path.join(cwd, 'package.json')
    const dependencies = { fict: '^0.40.0', '@fictjs/radix-ui': '^0.5.0' }
    const tools = ['@fictjs/compiler', '@fictjs/vite-plugin', '@fictjs/ssr', '@fictjs/hooks', '@fictjs/webpack-plugin']
    const check = async (versions: string[]) => {
      const devDependencies = Object.fromEntries(tools.map((name, i) => [name, versions[i]]))
      await writeFile(packageFile, JSON.stringify({ dependencies, devDependencies }))
      const result = await runDoctor(cwd)
      return result.issues.filter(issue => issue.code === 'incompatible-dependency').map(issue => issue.message)
    }

    const messages = await check(['^0.39.0', '~0.39.0', '0.39.0', '^0.31.0', '~0.39.0'])
    expect(messages).toHaveLength(tools.length)
    for (const name of tools) {
      expect(messages).toContainEqual(expect.stringContaining(name + ' >='))
    }
    expect(await check(['0.40.0', '^0.40.0', '~0.40.0', '^0.32.0', '^0.40.0'])).toEqual([])
    expect(await check(['0.40.0', '0.40.0', '0.40.0', '0.32.0', '0.40.0'])).toEqual([
      expect.stringContaining('@fictjs/vite-plugin >=0.40.1'),
    ])
    expect(await check(['0.40.0', '^0.40.1', '0.40.0', '0.32.0', '0.40.0'])).toEqual([])
    expect(await check(['workspace:*', 'file:../vite', 'latest', '^0.31.0 || ^0.32.0', 'workspace:*'])).toEqual([])

    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: 'https://example.com/registry.json' }))
    expect(await check(['0.39.0', '0.39.0', '0.39.0', '0.31.0', '0.39.0'])).toEqual([])
  })

  it('detects an installed Vite plugin still locked to 0.40.0 under a compatible range', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-vite-'))
    const plugin = path.join(cwd, 'node_modules/@fictjs/vite-plugin')
    await mkdir(plugin, { recursive: true })
    await writeFile(path.join(cwd, 'package.json'), JSON.stringify({
      dependencies: { fict: '^0.40.0', '@fictjs/hooks': '^0.32.0' },
      devDependencies: { '@fictjs/vite-plugin': '^0.40.0' },
    }))
    await writeFile(path.join(plugin, 'index.js'), 'throw new Error("doctor must not run plugin code")')
    const check = async (version: string) => {
      await writeFile(path.join(plugin, 'package.json'), JSON.stringify({
        name: '@fictjs/vite-plugin', version, exports: './index.js',
      }))
      const result = await runDoctor(cwd)
      return result.issues.filter(issue => issue.code === 'incompatible-dependency')
    }
    expect(await check('0.40.0')).toEqual([
      expect.objectContaining({ message: expect.stringContaining('@fictjs/vite-plugin >=0.40.1') }),
    ])
    expect(await check('0.40.1')).toEqual([])
  })

  it('distinguishes the CLI Node floor from the native Fict compiler requirement', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-doctor-node-'))
    const check = async (node: string, devDependencies: Record<string, string>) => {
      await writeFile(path.join(cwd, 'package.json'), JSON.stringify({ dependencies: { fict: '0.40.0' }, devDependencies }))
      vi.stubGlobal('process', Object.create(process, { versions: { value: { ...process.versions, node } } }))
      try {
        const result = await runDoctor(cwd)
        return result.issues.filter(issue => issue.code === 'incompatible-node')
      } finally {
        vi.unstubAllGlobals()
      }
    }
    const compiler = { '@fictjs/compiler': '^0.40.0' }
    const vite = { '@fictjs/vite-plugin': '0.40.0' }
    expect(await check('22.13.0', { ...compiler, ...vite })).toEqual([
      { level: 'error', code: 'incompatible-node', message: expect.stringContaining('22.18.0') },
    ])
    expect(await check('22.17.1', vite)).toHaveLength(1)
    expect(await check('22.17.1', { '@fictjs/webpack-plugin': '~0.40.0' })).toHaveLength(1)
    expect(await check('22.18.0', compiler)).toEqual([])
    expect(await check('22.13.0', { '@fictjs/ssr': '0.40.0' })).toEqual([])
    expect(await check('22.13.0', { '@fictjs/compiler': 'workspace:*' })).toEqual([])
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: 'https://example.com/registry.json' }))
    expect(await check('22.13.0', compiler)).toEqual([])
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
