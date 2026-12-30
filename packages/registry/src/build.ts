import { lstat, mkdir, realpath, rename, rm, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { resolvePathWithinRoot } from './paths'
import { inspectRegistry, formatRegistryDiagnostics, type RegistrySourceOptions } from './source'
import { registrySchemaUrl, registryItemSchemaUrl } from './urls'
import type { Registry } from './schema'

export interface RegistryBuildOptions extends RegistrySourceOptions {
  outputDir?: string
  dryRun?: boolean
}

export function createRegistryCatalog(registry: Registry): Registry {
  return {
    ...registry,
    $schema: registrySchemaUrl,
    name: registry.name,
    homepage: registry.homepage,
    items: registry.items.map(item => {
      if (!item.files) return item
      const files = item.files.map(file => {
        const description = { ...file }
        delete description.content
        return description
      })
      return { ...item, files }
    }),
  }
}

export function createRegistryIndex(registry: Registry) {
  return registry.items.map(item => ({
    name: item.name, type: item.type,
    ...(item.version !== undefined && { version: item.version }),
    ...(item.title !== undefined && { title: item.title }),
    ...(item.description !== undefined && { description: item.description }),
    ...(item.type === 'registry:font' && { font: item.font }),
    ...(item.registryDependencies?.length && { registryDependencies: item.registryDependencies }),
    manifest: item.name + '.json',
  }))
}

async function inspectTarget(file: string, sources: Set<string>) {
  const info = await lstat(file).catch(error => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (!info) return
  if (!info.isFile() || sources.has(await realpath(file))) {
    throw new Error('Registry output would replace a source or non-file target: ' + file)
  }
}

async function publishFile(file: string, json: string) {
  await mkdir(path.dirname(file), { recursive: true })
  const temp = file + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(temp, json, { flag: 'wx' })
    await rename(temp, file)
  } finally {
    await rm(temp, { force: true })
  }
}

/** Emit item manifests first, then the source-free catalog and lightweight index. */
export async function buildRegistry(options: RegistryBuildOptions = {}) {
  const { registry, report, root, sources } = await inspectRegistry(options)
  if (!report.valid) throw new Error(formatRegistryDiagnostics(report))
  const outputDir = resolvePathWithinRoot(root, options.outputDir ?? 'public/r')
  const outputs = new Map<string, string>()
  const paths = new Set<string>()
  const plan = (name: string, value: unknown) => {
    const file = resolvePathWithinRoot(root, path.join(outputDir, name + '.json'))
    const key = file.toLowerCase()
    if (paths.has(key)) throw new Error('Duplicate registry output: ' + name)
    paths.add(key)
    outputs.set(file, JSON.stringify(value, null, 2) + '\n')
  }
  for (const item of registry.items) {
    plan(item.name, { ...item, $schema: registryItemSchemaUrl })
  }
  plan('registry', createRegistryCatalog(registry))
  // Some legacy registries have a real theme named "index".
  if (!registry.items.some(item => item.name === 'index')) plan('index', createRegistryIndex(registry))
  for (const file of outputs.keys()) {
    for (let parent = path.dirname(file); parent !== outputDir; parent = path.dirname(parent)) {
      if (paths.has(parent.toLowerCase())) throw new Error('A registry target is also an output directory: ' + parent)
    }
    await inspectTarget(file, sources)
  }
  if (!options.dryRun) {
    for (const [file, json] of outputs) await publishFile(file, json)
  }
  return { outputDir, files: [...outputs.keys()], items: registry.items.length }
}
