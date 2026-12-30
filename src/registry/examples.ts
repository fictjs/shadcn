import { readFileSync } from 'node:fs'
import path from 'node:path'

import { remapRegistryImports } from './context'
import type { RegistryEntry } from './types'

interface ExampleSummary {
  name: string
  type: string
  version: string
  description: string
}

interface ExampleManifest extends ExampleSummary {
  registryDependencies: string[]
  dependencies: string[]
  files: { content: string }[]
}

function examplesDirectory() {
  // tsup produces both dist/index and dist/bin/fictcn. The source checkout
  // uses the generated public registry directly in tests.
  switch (path.basename(__dirname)) {
    case 'registry': return path.resolve(__dirname, '../../apps/v4/public/r/fict')
    case 'bin': return path.resolve(__dirname, '../examples')
    default: return path.resolve(__dirname, 'examples')
  }
}

let catalog: Map<string, ExampleSummary> | undefined

function examples() {
  if (!catalog) {
    const items: ExampleSummary[] = JSON.parse(readFileSync(path.join(examplesDirectory(), 'index.json'), 'utf8'))
    catalog = new Map(items.filter(item => item.type === 'registry:example').map(item => [item.name, item]))
  }
  return catalog
}

export function listBuiltinExampleNames(): string[] {
  return [...examples().keys()]
}

export function getBuiltinExample(name: string): RegistryEntry | null {
  const entry = examples().get(name)
  return entry ? createExample(entry, true) : null
}

export function builtinExamples(requireFiles: boolean, names?: readonly string[]): RegistryEntry[] {
  const result: RegistryEntry[] = []
  for (const name of names ? new Set(names) : examples().keys()) {
    const entry = examples().get(name)
    if (entry) result.push(createExample(entry, requireFiles))
  }
  return result
}

function createExample(entry: ExampleSummary, requireFiles: boolean): RegistryEntry {
  const base: RegistryEntry = {
    name: entry.name,
    type: 'ui-component',
    example: true,
    version: entry.version,
    description: entry.description,
    registryDependencies: [],
    dependencies: [],
    files: [],
  }
  if (!requireFiles) return base

  const item: ExampleManifest = JSON.parse(readFileSync(path.join(examplesDirectory(), entry.name + '.json'), 'utf8'))
  if (item.type !== 'registry:example' || item.name !== entry.name || item.files.length !== 1 || !item.files[0].content) {
    throw new Error(`Invalid bundled example: ${entry.name}`)
  }
  return {
    ...base,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files: [{
      path: `{{examplesDir}}/${entry.name}.tsx`,
      content: context => remapRegistryImports(item.files[0].content, context),
    }],
  }
}
