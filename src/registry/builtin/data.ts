import tableSource from '../../../templates/table.tsx?raw'
import { componentSource } from './source-template'
import type { RegistryEntry } from '../types'

export const dataComponentRegistry: RegistryEntry[] = [
  componentSource('table', 'Table composition primitives', tableSource, {
    registryDependencies: ['aria-selection'],
  }),
]
