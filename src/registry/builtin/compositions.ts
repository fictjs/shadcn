import directionSource from '../../../templates/direction.tsx?raw'
import { componentSource } from './source-template'

export const compositions = [
  componentSource('direction', 'Text direction and locale context shared with Radix primitives', directionSource, {
    dependencies: ['@fictjs/radix-ui'],
  }),
]
