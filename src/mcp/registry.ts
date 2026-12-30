import path from 'node:path'
import { isBuiltinNamespace, isRegistryItemName, isRegistryNamespace, parseRegistryName } from '../../packages/registry/src/namespace'
import { searchRegistry } from '../commands/search'
import { runView } from '../commands/view'
import { loadConfig } from '../core/config'
import { CONFIG_FILE } from '../core/constants'
import { exists } from '../core/io'
import { findProjectRoot } from '../core/project'

export class ToolInputError extends Error {}

export async function projectRegistry(cwd: string) {
  const root = await findProjectRoot(cwd).catch(() => path.resolve(cwd))
  const initialized = await exists(path.join(root, CONFIG_FILE))
  const config = await loadConfig(root)
  const names = ['@fict', ...Object.keys(config.registries ?? {})]
  if (config.registry !== 'builtin') names.push('default')

  function source(name: string) {
    if (isBuiltinNamespace(name)) return name
    if (name === 'default') return config.registry
    if (isRegistryNamespace(name) && Object.hasOwn(config.registries ?? {}, name)) return name
    throw new ToolInputError('Choose a registry reported by get_project_registries.')
  }

  function validate(items: string[]) {
    for (const item of items) {
      // There is no arbitrary file, URL or shell-argument input on this transport.
      if (!/^(?:@[\w-]+\/)?[\w][\w./-]*$/.test(item) || /\.json$/i.test(item)) {
        throw new ToolInputError('Provide item names such as button or @fict/button.')
      }
      const parsed = parseRegistryName(item)
      if (parsed) source(parsed.namespace)
      else if (!isRegistryItemName(item)) throw new ToolInputError('Invalid registry item name.')
    }
    return items
  }

  async function search(options: {
    query?: string; registries?: string[]; types?: string[]; offset?: number; limit?: number
  }) {
    const all = !options.registries?.length
    const registries = (all ? names : options.registries!).map(source)
    const skipped: string[] = []
    const results = await searchRegistry(options.query ?? '', {
      cwd: root, config, registries, type: options.types?.join(',') || undefined,
      limit: options.limit === 0 ? Number.MAX_SAFE_INTEGER : options.limit,
      offset: options.offset,
      onUnavailable: all ? registry => { skipped.push(registry === config.registry ? 'default' : registry) } : undefined,
    })
    return { ...results, ...(skipped.length && { skipped }) }
  }

  async function view(items: string[]) {
    return runView({ cwd: root, items: validate(items), namedOnly: true })
  }

  async function examples(options: { query: string; registries?: string[] }) {
    const { items, ...page } = await search({ ...options, types: ['example'], limit: 5 })
    return { ...page, items: items.length ? await view(items.map(item => item.name)) : [] }
  }

  return {
    info: { initialized, registries: names, aliases: { '@shadcn': '@fict' } },
    search, examples, view,
    command: (items: string[]) => 'npx -y @fictjs/shadcn@latest add ' + validate(items).join(' '),
  }
}
