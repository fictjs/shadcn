import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { RegistryItemNotFoundError } from '../packages/registry/src/errors'
import {
  configJsonSchema, iconsSchema, registryBaseColorSchema, registryIndexSchema, stylesSchema,
  type Preset, type RegistryItem,
} from '../packages/registry/src/schema'
import styles from '../packages/styles/src/catalog.json'

// Source tests read the site's public files. The package ships those exact
// manifests next to the registry module, independent of the consumer's cwd.
const directory = path.basename(__dirname) === 'src'
  ? path.resolve(__dirname, '../apps/v4/public/r')
  : path.resolve(__dirname, 'catalog')

async function metadata(name: string): Promise<unknown> {
  return JSON.parse(await readFile(path.join(directory, name + '.json'), 'utf8'))
}

export async function getShadcnRegistryIndex(): Promise<RegistryItem[]> {
  return registryIndexSchema.parse(await metadata('index'))
}

export async function getRegistryStyles() {
  return stylesSchema.parse(styles.map(({ name, title }) => ({ name, label: title })))
}

export async function getRegistryIcons() {
  return iconsSchema.parse(await metadata('icons/index'))
}

// Gray and slate remain available for older configurations, but Create no
// longer offers them as new base colors.
const bases = ['neutral', 'zinc', 'stone', 'mauve', 'olive', 'mist', 'taupe']
export async function getRegistryBaseColors() {
  return bases.map(name => ({ name, label: name[0].toUpperCase() + name.slice(1) }))
}

export async function getRegistryBaseColor(name: string) {
  if (!bases.includes(name) && name !== 'gray' && name !== 'slate') {
    throw new RegistryItemNotFoundError(name)
  }
  return registryBaseColorSchema.parse(await metadata('colors/' + name))
}

let cachedPresets: Preset[] | undefined

export async function getPresets(options?: { useCache?: boolean }) {
  if (!cachedPresets || options?.useCache === false) {
    cachedPresets = configJsonSchema.parse(await metadata('config')).presets
  }
  return structuredClone(cachedPresets)
}

export async function getPreset(name: string, options?: { useCache?: boolean }) {
  const key = name.toLowerCase()
  return (await getPresets(options)).find(item => item.name.toLowerCase() === key) ?? null
}
