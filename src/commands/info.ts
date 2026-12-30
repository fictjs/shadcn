import path from 'node:path'

import { publicRegistry } from '../registry/addresses'
import { loadConfig, loadLock } from '../core/config'
import { CONFIG_FILE } from '../core/constants'
import { exists, readJsonFile } from '../core/io'
import { getBlocksDir, getExamplesDir, getThemesDir } from '../core/layout'
import { detectPackageManager, findProjectRoot } from '../core/project'

interface Package {
  name?: string
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

export async function runInfo(cwd = process.cwd()) {
  const root = await findProjectRoot(cwd)
  const [pkg, config, lock, initialized, packageManager] = await Promise.all([
    readJsonFile<Package>(path.join(root, 'package.json')),
    loadConfig(root), loadLock(root), exists(path.join(root, CONFIG_FILE)), detectPackageManager(root),
  ])
  const names = (entries: typeof lock.components) => Object.keys(entries).sort()
  return {
    project: pkg.name ?? path.basename(root),
    root,
    packageManager,
    initialized,
    fict: pkg.dependencies?.fict ?? pkg.devDependencies?.fict ?? pkg.peerDependencies?.fict ?? null,
    config: {
      ...config,
      registry: publicRegistry(config.registry),
      ...(config.registryItems && {
        registryItems: Object.fromEntries(Object.entries(config.registryItems).map(([name, url]) => [name, publicRegistry(url)])),
      }),
      ...(config.registries && {
        registries: Object.fromEntries(Object.entries(config.registries).map(([name, entry]) =>
          [name, publicRegistry(typeof entry === 'string' ? entry : entry.url)])),
      }),
      blocksDir: getBlocksDir(config), themesDir: getThemesDir(config), examplesDir: getExamplesDir(config),
    },
    installed: { components: names(lock.components), blocks: names(lock.blocks), themes: names(lock.themes) },
  }
}
