import { isBuiltinNamespace, isRegistryNamespace, registryConfigItemSchema } from '../../packages/registry/src/namespace'
import { loadConfig, projectConfigDefaults } from '../core/config'
import { CONFIG_FILE } from '../core/constants'
import { patchJsonc, readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { findProjectRoot } from '../core/project'

export interface RegistryAddOptions {
  cwd?: string
  registries: string[]
  force?: boolean
  dryRun?: boolean
}

export async function runRegistryAdd(options: RegistryAddOptions) {
  const root = await findProjectRoot(options.cwd ?? process.cwd())
  const config = await loadConfig(root)
  const changes = new Map<string, string>()
  if (!options.registries.length) throw new Error('Specify at least one registry as @namespace=url.')
  for (const input of options.registries) {
    const split = input.indexOf('=')
    const name = split < 0 ? input : input.slice(0, split)
    if (!isRegistryNamespace(name)) throw new Error('Invalid registry namespace. Use @namespace=url.')
    const current = config.registries?.[name]
    if (split < 0 && (current || isBuiltinNamespace(name))) continue
    if (isBuiltinNamespace(name)) throw new Error('Cannot override built-in registry ' + name + '.')
    const url = input.slice(split + 1)
    if (split < 0 || !registryConfigItemSchema.safeParse(url).success) {
      throw new Error('Provide a URL template such as ' + name + '=https://example.org/r/{name}.json.')
    }
    if (changes.has(name) && changes.get(name) !== url) throw new Error('Conflicting definitions for ' + name + '.')
    if (current === url) continue
    if (current !== undefined && !options.force) throw new Error(name + ' is configured. Use --force to replace it.')
    changes.set(name, url)
  }
  if (!options.dryRun && changes.size) {
    let text = await readTextIfExists(resolvePathWithinRoot(root, CONFIG_FILE)) ?? JSON.stringify(await projectConfigDefaults(root, config), null, 2) + '\n'
    for (const [name, url] of changes) text = patchJsonc(text, ['registries', name], url)
    await upsertTextFile(root, CONFIG_FILE, text)
  }
  return [...changes.keys()]
}
