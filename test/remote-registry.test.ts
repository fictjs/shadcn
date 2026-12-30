import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterEach, describe, expect, it } from 'vitest'

import { runAdd } from '../src/commands/add'
import { runBlocksInstall } from '../src/commands/blocks'
import { runDoctor } from '../src/commands/doctor'
import { runInfo } from '../src/commands/info'
import { runDiff } from '../src/commands/diff'
import { runListFromRegistry } from '../src/commands/list'
import { runSearchFromRegistry } from '../src/commands/search'
import { runUpdate } from '../src/commands/update'
import { DEFAULT_CONFIG, LOCK_FILE } from '../src/core/constants'
import { builtinBlocks, builtinComponents, builtinThemes } from '../src/registry/builtin'
import { builtinExamples } from '../src/registry/examples'
import { renderRegistryEntryFiles } from '../src/registry/render'
import { loadRegistryDataset } from '../src/registry/source'

describe('remote registry support', () => {
  const servers: Array<ReturnType<typeof createServer>> = []
  const ORIGINAL_ALLOW_CROSS_ORIGIN = process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES

  afterEach(async () => {
    await Promise.all(
      servers.map(async server => {
        server.close()
        await once(server, 'close')
      }),
    )
    servers.length = 0
    if (ORIGINAL_ALLOW_CROSS_ORIGIN === undefined) {
      delete process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES
    } else {
      process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES = ORIGINAL_ALLOW_CROSS_ORIGIN
    }
  })

  it('keeps signed registry paths, query parameters and status text out of diagnostics', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (_, response) => {
      response.writeHead(403, 'hidden-status')
      response.end()
    })
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-diagnostics-'))
    try {
      const registry = registryUrl + '/hidden-path/catalog.json?token=hidden-param'
      await writeFile(path.join(cwd, 'package.json'), '{}')
      await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry }))
      const origin = new URL(registry).origin
      const warning = (await runDoctor(cwd)).issues.find(issue => issue.code === 'remote-registry')
      expect(warning?.message).toContain(origin)
      expect(warning?.message).not.toContain('hidden-')
      expect((await runInfo(cwd)).config.registry).toBe(origin)
      await expect(runListFromRegistry({ cwd, type: 'all' })).rejects.toMatchObject({
        message: 'Failed to fetch registry from ' + origin + ': HTTP 403',
      })
    } finally {
      await rm(cwd, { force: true, recursive: true })
    }
  })

  it('checks package names in the install plan before writing the dependency tree', async () => {
    const { registryUrl } = await startRegistryServer(servers, [{
      name: 'field', type: 'registry:ui', dependencies: ['--help'],
      files: [{ path: 'ui/field.tsx', content: 'export const Field = 1' }],
    }])
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-packages-'))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: registryUrl }))
    await expect(runAdd({ cwd, components: ['field'], skipInstall: true })).rejects.toThrow(/Invalid registry package/)
    await expect(readFile(path.join(cwd, LOCK_FILE))).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('loads only the requested website manifests and follows newly discovered dependencies', async () => {
    const calls: string[] = []
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      const filename = request.url!.slice('/registry/'.length)
      calls.push(filename)
      if (!['index.json', 'select.json', 'component-icons.json', 'direction.json', 'overlay-branches.json'].includes(filename)) {
        response.writeHead(404)
        response.end()
        return
      }
      void readFile(path.resolve('apps/v4/public/r/fict', filename)).then(
        json => response.end(json),
        () => { response.writeHead(404); response.end() },
      )
    })
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-index-'))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: registryUrl }))
    expect(await runListFromRegistry({ cwd })).toContain('select')
    expect(calls).toEqual(['index.json'])
    const result = await runAdd({ cwd, components: ['select'], skipInstall: true })
    expect(result.added).toEqual(['component-icons', 'direction', 'overlay-branches', 'select'])
    const owners = await readFile(path.join(cwd, 'src/lib/primitives/overlay-branches.ts'), 'utf8')
    expect(owners).toContain('export function useOverlayOwners(')
    const icons = await readFile(path.join(cwd, 'src/lib/component-icons.ts'), 'utf8')
    expect(icons).toContain('export const SelectorIcon')
    const lock = JSON.parse(await readFile(path.join(cwd, LOCK_FILE), 'utf8'))
    expect(lock.components.select.version).toBe('0.7.0')
    const target = path.join(cwd, 'src/components/ui/select.tsx')
    const contents = await readFile(target, 'utf8')
    expect(contents).toContain('export function Select(')
    expect((await runDiff({ cwd })).changed).toEqual([])
    await writeFile(target, 'local edit')
    expect((await runDiff({ cwd })).changed).toEqual(['select'])
    await runUpdate({ cwd, force: true, skipInstall: true })
    expect(await readFile(target, 'utf8')).toBe(contents)
    expect(calls).toEqual(['index.json', 'select.json', 'component-icons.json', 'direction.json', 'overlay-branches.json'])
  })

  it('rejects a mismatched item before writing any of its files', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-mismatch-'))
    const registry = pathToFileURL(path.join(cwd, 'index.json')).href
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry }))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'index.json'), JSON.stringify([{ name: 'badge', type: 'registry:ui' }]))
    await writeFile(path.join(cwd, 'badge.json'), JSON.stringify({
      name: 'button', type: 'registry:ui', files: [{ path: 'button.tsx', content: 'button' }],
    }))
    await expect(runAdd({ cwd, components: ['badge'], skipInstall: true })).rejects.toThrow('does not match')
    await expect(readFile(path.join(cwd, 'button.tsx'))).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('renders every website entry at the same custom paths and aliases as the offline CLI', async () => {
    const registry = pathToFileURL(path.resolve('apps/v4/public/r/fict/index.json')).href
    const remote = await loadRegistryDataset({ registry, requireFiles: true })
    const config = {
      ...DEFAULT_CONFIG,
      componentsDir: 'client/kit/ui', libDir: 'client/support',
      css: 'design/tokens.css', aliases: { base: '~' },
    }
    for (const [published, builtins] of [
      [remote.components, builtinComponents],
      [remote.components, builtinExamples(true)],
      [remote.blocks, builtinBlocks],
      [remote.themes, builtinThemes],
    ] as const) {
      for (const local of builtins) {
        const item = published[local.name]
        expect(item?.version, local.name).toBe(local.version)
        expect(renderRegistryEntryFiles(item, config), local.name).toEqual(renderRegistryEntryFiles(local, config))
      }
    }
  })

  it('lists remote entries from an index endpoint', async () => {
    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'x-button',
        type: 'ui-component',
        description: 'Remote button component',
      },
      {
        name: 'remote/auth-form',
        type: 'block',
        description: 'Remote auth block',
      },
      {
        name: 'theme-remote',
        type: 'theme',
        description: 'Remote theme',
      },
    ])

    const output = await runListFromRegistry({
      registry: registryUrl,
      type: 'all',
      json: true,
    })
    const parsed = JSON.parse(output) as Array<{ kind: string; name: string }>

    expect(parsed).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'component', name: 'x-button' }),
        expect.objectContaining({ kind: 'block', name: 'remote/auth-form' }),
        expect.objectContaining({ kind: 'theme', name: 'theme-remote' }),
      ]),
    )
  })

  it('searches remote entries by name and description', async () => {
    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'remote-command-palette',
        type: 'ui-component',
        description: 'Command palette with fuzzy search',
      },
      {
        name: 'theme-forest',
        type: 'theme',
        description: 'Forest tones',
      },
    ])

    const output = await runSearchFromRegistry('fuzzy', {
      registry: registryUrl,
    })

    expect(output).toContain('remote-command-palette')
    expect(output).not.toContain('theme-forest')
  })

  it('retries transient remote failures', async () => {
    let attempts = 0
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url !== '/registry/index.json') {
        response.writeHead(404)
        response.end('not found')
        return
      }

      attempts += 1
      if (attempts === 1) {
        response.writeHead(503, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ message: 'temporary outage' }))
        return
      }

      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(
        JSON.stringify([
          {
            name: 'retry-ok',
            type: 'ui-component',
            description: 'resolved after retry',
          },
        ]),
      )
    })

    const output = await runListFromRegistry({
      registry: registryUrl,
      type: 'components',
    })

    expect(output).toContain('retry-ok')
    expect(attempts).toBe(2)
  })

  it('caches remote registry responses across list/search calls', async () => {
    let requests = 0
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url !== '/registry/index.json') {
        response.writeHead(404)
        response.end('not found')
        return
      }

      requests += 1
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(
        JSON.stringify([
          {
            name: 'cached-entry',
            type: 'ui-component',
            description: 'served from cache',
          },
        ]),
      )
    })

    const listOutput = await runListFromRegistry({
      registry: registryUrl,
      type: 'components',
    })
    const searchOutput = await runSearchFromRegistry('cached-entry', {
      registry: registryUrl,
    })

    expect(listOutput).toContain('cached-entry')
    expect(searchOutput).toContain('cached-entry')
    expect(requests).toBe(1)
  })

  it('falls back to registry.json when index.json is missing', async () => {
    let indexRequests = 0
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        indexRequests += 1
        response.writeHead(404, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ message: 'index missing' }))
        return
      }

      if (request.url === '/registry/registry.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            {
              name: 'fallback-button',
              type: 'ui-component',
              description: 'Loaded from registry.json fallback',
            },
          ]),
        )
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const output = await runListFromRegistry({
      registry: registryUrl,
      type: 'components',
    })

    expect(output).toContain('fallback-button')
    expect(indexRequests).toBe(1)
  })

  it('supports direct .json registry URLs and items payloads', async () => {
    let indexRequests = 0
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        indexRequests += 1
        response.writeHead(500, { 'content-type': 'application/json' })
        response.end(JSON.stringify({ message: 'should not be called' }))
        return
      }

      if (request.url === '/registry/custom.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify({
            items: [
              {
                name: 'items-theme',
                type: 'theme',
                description: 'Theme delivered through items[]',
              },
            ],
          }),
        )
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const customRegistryUrl = `${registryUrl}/custom.json`
    const output = await runListFromRegistry({
      registry: customRegistryUrl,
      type: 'themes',
      json: true,
    })
    const parsed = JSON.parse(output) as Array<{ kind: string; name: string }>

    expect(parsed).toEqual(
      expect.arrayContaining([expect.objectContaining({ kind: 'theme', name: 'items-theme' })]),
    )
    expect(indexRequests).toBe(0)
  })

  it('loads file:// registries and referenced template files', async () => {
    const registryRoot = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-file-protocol-'))
    await mkdir(path.join(registryRoot, 'src/lib/registry/ui'), { recursive: true })

    await writeFile(
      path.join(registryRoot, 'index.json'),
      `${JSON.stringify(
        [
          {
            name: 'file-registry-button',
            type: 'ui-component',
            version: '1.0.0',
            files: [{ path: 'src/lib/registry/ui/file-registry-button.tsx' }],
          },
        ],
        null,
        2,
      )}\n`,
      'utf8',
    )
    await writeFile(
      path.join(registryRoot, 'src/lib/registry/ui/file-registry-button.tsx'),
      'export function FileRegistryButton() {\\n  return <button>file registry</button>\\n}\\n',
      'utf8',
    )

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-file-protocol-project-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: pathToFileURL(path.join(registryRoot, 'index.json')).toString(),
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const addResult = await runAdd({ cwd, components: ['file-registry-button'], skipInstall: true })
    expect(addResult.added).toContain('file-registry-button')

    const buttonPath = path.join(cwd, 'src/components/ui/file-registry-button.tsx')
    expect(await readFile(buttonPath, 'utf8')).toContain('FileRegistryButton')
  })

  it('rejects remote template paths that escape project root', async () => {
    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'escape-file',
        type: 'ui-component',
        version: '1.0.0',
        files: [
          {
            path: '../outside.txt',
            content: 'escape',
          },
        ],
      },
    ])

    const sandboxRoot = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-path-escape-'))
    const cwd = path.join(sandboxRoot, 'project')
    await mkdir(cwd, { recursive: true })
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    await expect(runAdd({ cwd, components: ['escape-file'], skipInstall: true })).rejects.toThrow(
      'Remote file path cannot traverse parent directories',
    )
    await expect(readFile(path.join(sandboxRoot, 'outside.txt'), 'utf8')).rejects.toThrow()
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })

  it('rejects HTTP registries that try to reference local file:// templates', async () => {
    const localSecret = await mkdtemp(path.join(tmpdir(), 'fictcn-http-registry-file-secret-'))
    const localSecretPath = path.join(localSecret, 'secret.tsx')
    await writeFile(localSecretPath, 'export const SECRET = true\n', 'utf8')

    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'file-scheme-in-http',
        type: 'ui-component',
        version: '1.0.0',
        files: [
          {
            path: pathToFileURL(localSecretPath).toString(),
          },
        ],
      },
    ])

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-http-file-protocol-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    await expect(runAdd({ cwd, components: ['file-scheme-in-http'], skipInstall: true })).rejects.toThrow(
      'Remote HTTP registries cannot reference local file URLs',
    )
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })

  it('rejects cross-origin HTTP template references by default', async () => {
    const templateHost = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/src/lib/registry/ui/cross-origin-button.tsx') {
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end('export function CrossOriginButton() {\\n  return <button>cross origin</button>\\n}\\n')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'cross-origin-button',
        type: 'ui-component',
        version: '1.0.0',
        files: [
          {
            path: `${templateHost.registryUrl}/src/lib/registry/ui/cross-origin-button.tsx`,
          },
        ],
      },
    ])

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-http-cross-origin-blocked-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    await expect(runAdd({ cwd, components: ['cross-origin-button'], skipInstall: true })).rejects.toThrow(
      'Cross-origin remote file references are not allowed by default',
    )
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })

  it('allows cross-origin HTTP template references when explicitly enabled', async () => {
    process.env.FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES = '1'

    const templateHost = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/src/lib/registry/ui/cross-origin-allowed.tsx') {
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end('export function CrossOriginAllowed() {\\n  return <button>allowed</button>\\n}\\n')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'cross-origin-allowed',
        type: 'ui-component',
        version: '1.0.0',
        files: [
          {
            path: `${templateHost.registryUrl}/src/lib/registry/ui/cross-origin-allowed.tsx`,
          },
        ],
      },
    ])

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-http-cross-origin-allowed-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runAdd({ cwd, components: ['cross-origin-allowed'], skipInstall: true })
    expect(result.added).toContain('cross-origin-allowed')
    expect(await readFile(path.join(cwd, 'src/components/ui/cross-origin-allowed.tsx'), 'utf8')).toContain(
      'CrossOriginAllowed',
    )
  })

  it('reports invalid JSON payloads from remote registries', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end('not-json')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    await expect(
      runListFromRegistry({
        registry: registryUrl,
        type: 'all',
      }),
    ).rejects.toThrow('is not valid JSON')
  })

  it('reports file:// registry paths that do not exist', async () => {
    const missingPath = path.join(tmpdir(), `fictcn-missing-registry-${Date.now()}`, 'index.json')
    await expect(
      runListFromRegistry({
        registry: pathToFileURL(missingPath).toString(),
        type: 'all',
      }),
    ).rejects.toThrow('File not found for registry source')
  })

  it('rejects empty remote registry payloads', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end('[]')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    await expect(
      runListFromRegistry({
        registry: registryUrl,
        type: 'all',
      }),
    ).rejects.toThrow('did not contain valid entries')
  })

  it('ignores entries with non-string or unsupported type values', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            { name: 'bad-type-number', type: 123, description: 'ignored' },
            { name: 'bad-type-string', type: 'unsupported-type', description: 'ignored' },
            { name: 'good-entry', type: 'ui-component', description: 'kept' },
          ]),
        )
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const output = await runListFromRegistry({
      registry: registryUrl,
      type: 'components',
    })
    expect(output).toContain('good-entry')
    expect(output).not.toContain('bad-type-number')
    expect(output).not.toContain('bad-type-string')
  })

  it('follows new block and transitive component dependencies on a lockfile update', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-block-update-'))
    const registry = path.join(cwd, 'index.json')
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: pathToFileURL(registry).href }))
    const entry = (name: string, type: 'block' | 'ui-component', registryDependencies: string[] = []) => {
      const dir = type === 'block' ? '{{blocksDir}}' : '{{componentsDir}}'
      return {
        name, type, registryDependencies, dependencies: [], version: '1.0.0',
        files: [{ path: `${dir}/${name}.tsx`, content: name }],
      }
    }
    await writeFile(registry, JSON.stringify([entry('account', 'block')]))
    await runBlocksInstall({ cwd, blocks: ['account'], skipInstall: true })
    const nextRegistry = path.join(cwd, 'next.json')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: pathToFileURL(nextRegistry).href }))
    await writeFile(nextRegistry, JSON.stringify([
      entry('account', 'block', ['settings', 'label']),
      entry('settings', 'block', ['field']),
      entry('field', 'ui-component', ['label']),
      entry('label', 'ui-component'),
    ]))

    const diff = await runDiff({ cwd })
    expect(diff.changed).toEqual(['field', 'label', 'settings'])
    expect(diff.patches).toHaveLength(3)
    expect((await runUpdate({ cwd, skipInstall: true })).updated).toEqual(['account', 'field', 'label', 'settings'])
    expect((await runDiff({ cwd })).changed).toEqual([])
  })

  it('adds, diffs, and updates remote components', async () => {
    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'remote-button',
        type: 'ui-component',
        version: '1.0.0',
        description: 'Remote button primitive',
        dependencies: [],
        registryDependencies: [],
        files: [
          {
            path: '{{componentsDir}}/remote-button.tsx',
            content: 'export function RemoteButton() {\n  return <button>Remote</button>\n}\n',
          },
        ],
      },
      {
        name: 'remote-dialog',
        type: 'ui-component',
        version: '1.0.0',
        description: 'Remote dialog depending on remote-button',
        dependencies: [],
        registryDependencies: ['remote-button'],
        files: [
          {
            path: '{{componentsDir}}/remote-dialog.tsx',
            content: 'export function RemoteDialog() {\n  return <section>Dialog</section>\n}\n',
          },
        ],
      },
    ])

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-mutation-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const addResult = await runAdd({ cwd, components: ['remote-dialog'], skipInstall: true })
    expect(addResult.added).toContain('remote-button')
    expect(addResult.added).toContain('remote-dialog')

    const buttonPath = path.join(cwd, 'src/components/ui/remote-button.tsx')
    const dialogPath = path.join(cwd, 'src/components/ui/remote-dialog.tsx')
    expect(await readFile(buttonPath, 'utf8')).toContain('RemoteButton')
    expect(await readFile(dialogPath, 'utf8')).toContain('RemoteDialog')

    const lockRaw = await readFile(path.join(cwd, LOCK_FILE), 'utf8')
    expect(lockRaw).toContain(registryUrl)

    await writeFile(buttonPath, 'local remote edits\n', 'utf8')
    const diff = await runDiff({ cwd, components: ['remote-button'] })
    expect(diff.changed).toContain('remote-button')

    const guardedUpdate = await runUpdate({ cwd, components: ['remote-button'], skipInstall: true })
    expect(guardedUpdate.skipped).toContain('remote-button')

    const forcedUpdate = await runUpdate({
      cwd,
      components: ['remote-button'],
      force: true,
      skipInstall: true,
    })
    expect(forcedUpdate.updated).toContain('remote-button')
    expect(await readFile(buttonPath, 'utf8')).toContain('RemoteButton')
  })

  it('resolves registry file references for component and block installs', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            {
              name: 'utils',
              type: 'registry:lib',
              files: [
                {
                  path: 'src/lib/registry/lib/utils.ts',
                },
              ],
            },
            {
              name: 'ref-accordion',
              type: 'registry:ui',
              registryDependencies: ['utils'],
              files: [
                {
                  path: 'src/lib/registry/ui/ref-accordion/index.ts',
                },
              ],
            },
            {
              name: 'ref-dashboard',
              type: 'registry:block',
              registryDependencies: ['ref-accordion'],
              files: [
                {
                  path: 'src/lib/registry/blocks/ref-dashboard.tsx',
                },
              ],
            },
          ]),
        )
        return
      }

      if (request.url === '/registry/src/lib/registry/lib/utils.ts') {
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end("export const cn = (...classes: string[]) => classes.filter(Boolean).join(' ')\\n")
        return
      }

      if (request.url === '/registry/src/lib/registry/ui/ref-accordion/index.ts') {
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end("export const RefAccordion = 'ok'\\n")
        return
      }

      if (request.url === '/registry/src/lib/registry/blocks/ref-dashboard.tsx') {
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end('export function RefDashboardBlock() {\\n  return <section>dashboard</section>\\n}\\n')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-file-refs-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const addResult = await runAdd({ cwd, components: ['ref-accordion'], skipInstall: true })
    expect(addResult.added).toContain('utils')
    expect(addResult.added).toContain('ref-accordion')

    const utilsPath = path.join(cwd, 'src/lib/utils.ts')
    const accordionPath = path.join(cwd, 'src/components/ui/ref-accordion/index.ts')
    expect(await readFile(utilsPath, 'utf8')).toContain('export const cn')
    expect(await readFile(accordionPath, 'utf8')).toContain("export const RefAccordion = 'ok'")

    const blockResult = await runBlocksInstall({ cwd, blocks: ['ref-dashboard'], skipInstall: true })
    expect(blockResult.added).toContain('ref-dashboard')

    const blockPath = path.join(cwd, 'src/components/blocks/ref-dashboard.tsx')
    expect(await readFile(blockPath, 'utf8')).toContain('<section>dashboard</section>')
  })

  it('maps legacy blocks/* file paths for block entries', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            {
              name: 'legacy-mapped-block',
              type: 'block',
              files: [
                {
                  path: 'blocks/legacy-mapped-block.tsx',
                  content: 'export function LegacyMappedBlock() {\\n  return <section>legacy</section>\\n}\\n',
                },
              ],
            },
          ]),
        )
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-block-legacy-path-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runBlocksInstall({ cwd, blocks: ['legacy-mapped-block'], skipInstall: true })
    expect(result.added).toContain('legacy-mapped-block')
    const blockPath = path.join(cwd, 'src/components/blocks/legacy-mapped-block.tsx')
    expect(await readFile(blockPath, 'utf8')).toContain('LegacyMappedBlock')
  })

  it('retries transient file fetch failures for remote template files', async () => {
    let fileRequests = 0
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            {
              name: 'retry-file-button',
              type: 'ui-component',
              files: [
                {
                  path: 'src/lib/registry/ui/retry-file-button.tsx',
                },
              ],
            },
          ]),
        )
        return
      }

      if (request.url === '/registry/src/lib/registry/ui/retry-file-button.tsx') {
        fileRequests += 1
        if (fileRequests === 1) {
          response.writeHead(503, { 'content-type': 'text/plain' })
          response.end('retry me')
          return
        }
        response.writeHead(200, { 'content-type': 'text/plain' })
        response.end('export function RetryFileButton() {\\n  return <button>retry file</button>\\n}\\n')
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-file-retry-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    const result = await runAdd({ cwd, components: ['retry-file-button'], skipInstall: true })
    expect(result.added).toContain('retry-file-button')
    expect(fileRequests).toBe(2)
  })

  it('checks the destination of each redirect before reading registry files', async () => {
    const calls: string[] = []
    const other = await startCustomRegistryServer(servers, (request, response) => {
      calls.push(request.url!)
      response.end('export const bad = true')
    })
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.end(JSON.stringify(['local', 'remote'].map(name => ({
          name, type: 'registry:ui', files: [{ path: name + '.tsx', type: 'registry:ui' }],
        }))))
        return
      }
      if (request.url === '/content') return response.end('export const ok = true')
      response.writeHead(302, { Location: request.url?.includes('local') ? '/content' : other.registryUrl })
      response.end()
    })
    const options = { registry: registryUrl, requireFiles: true }
    await expect(loadRegistryDataset({ ...options, names: ['local'] })).resolves.toBeDefined()
    await expect(loadRegistryDataset({ ...options, names: ['remote'] })).rejects.toThrow('Cross-origin')
    expect(calls).toEqual([])
  })

  it.skipIf(process.platform === 'win32')('resolves symlinks before accepting referenced source files', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'fictcn-file-references-'))
    try {
      const directory = path.join(root, 'registry')
      const file = path.join(directory, 'index.json')
      await mkdir(directory)
      await writeFile(path.join(root, 'outside.tsx'), 'export const outside = true')
      await symlink('../outside.tsx', path.join(directory, 'inside.tsx'))
      await writeFile(file, JSON.stringify([{
        name: 'row', type: 'registry:ui', files: [{ path: 'inside.tsx', target: '@ui/row.tsx' }],
      }]))
      const registry = pathToFileURL(file).href
      await expect(loadRegistryDataset({ registry, requireFiles: true })).rejects.toThrow('escapes project root')
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })

  it('fails fast when remote file references are unavailable', async () => {
    const { registryUrl } = await startCustomRegistryServer(servers, (request, response) => {
      if (request.url === '/registry/index.json') {
        response.writeHead(200, { 'content-type': 'application/json' })
        response.end(
          JSON.stringify([
            {
              name: 'broken-button',
              type: 'ui-component',
              version: '1.0.0',
              files: [
                {
                  path: 'src/lib/registry/ui/broken-button.tsx',
                },
              ],
            },
          ]),
        )
        return
      }

      response.writeHead(404)
      response.end('not found')
    })

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-file-missing-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    await expect(runAdd({ cwd, components: ['broken-button'], skipInstall: true })).rejects.toThrow(
      'Failed to fetch registry',
    )

    await expect(readFile(path.join(cwd, 'src/components/ui/broken-button.tsx'), 'utf8')).rejects.toThrow()
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })

  it('reports circular dependency graphs from remote registries', async () => {
    const { registryUrl } = await startRegistryServer(servers, [
      {
        name: 'alpha-card',
        type: 'ui-component',
        version: '1.0.0',
        registryDependencies: ['beta-card'],
        files: [
          {
            path: '{{componentsDir}}/alpha-card.tsx',
            content: 'export function AlphaCard() {\\n  return <div>alpha</div>\\n}\\n',
          },
        ],
      },
      {
        name: 'beta-card',
        type: 'ui-component',
        version: '1.0.0',
        registryDependencies: ['alpha-card'],
        files: [
          {
            path: '{{componentsDir}}/beta-card.tsx',
            content: 'export function BetaCard() {\\n  return <div>beta</div>\\n}\\n',
          },
        ],
      },
    ])

    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-circular-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')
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
          registry: registryUrl,
          aliases: {
            base: '@',
          },
        },
        null,
        2,
      )}\n`,
      'utf8',
    )

    await expect(runAdd({ cwd, components: ['alpha-card'], skipInstall: true })).rejects.toThrow(
      'Circular registry component dependency detected',
    )

    await expect(readFile(path.join(cwd, 'src/components/ui/alpha-card.tsx'), 'utf8')).rejects.toThrow()
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })
})

async function startRegistryServer(
  servers: Array<ReturnType<typeof createServer>>,
  entries: unknown[],
): Promise<{ registryUrl: string }> {
  return startCustomRegistryServer(servers, (request, response) => {
    if (request.url === '/registry/index.json') {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify(entries))
      return
    }

    response.writeHead(404)
    response.end('not found')
  })
}

async function startCustomRegistryServer(
  servers: Array<ReturnType<typeof createServer>>,
  handler: (request: IncomingMessage, response: ServerResponse<IncomingMessage>) => void,
): Promise<{ registryUrl: string }> {
  const server = createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  servers.push(server)

  const address = server.address() as AddressInfo
  return {
    registryUrl: `http://127.0.0.1:${address.port}/registry`,
  }
}
