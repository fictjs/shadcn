import useMobileSource from '../../../templates/use-mobile.ts?raw'
import directionSource from '../../../templates/direction.tsx?raw'
import { componentSource } from './source-template'

export const compositions = [
  componentSource('direction', 'Text direction and locale context shared with Radix primitives', directionSource, {
    dependencies: ['@fictjs/radix-ui'],
  }),
  componentSource('use-mobile', 'Lifecycle-aware viewport breakpoint accessor', useMobileSource, {
    path: '{{libDir}}/hooks/use-mobile.ts',
    registryDependencies: ['is-mobile'],
  }),
]
