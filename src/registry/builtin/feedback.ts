import toastPrimitive from '../../../packages/primitives/src/toast.ts?raw'
import toastSource from '../../../templates/toast.tsx?raw'
import progressSource from '../../../templates/progress.tsx?raw'
import { componentSource, sourceFile } from './source-template'
import type { RegistryEntry } from '../types'

export const feedbackComponentRegistry: RegistryEntry[] = [
  componentSource('toast', 'Accessible notification regions with actions, async updates and independent queues', toastSource, {
    registryDependencies: ['component-icons'],
    dependencies: ['@fictjs/radix-ui'],
    files: [
      sourceFile('{{libDir}}/primitives/toast.ts', toastPrimitive),
      sourceFile('{{componentsDir}}/toaster.tsx', "export { Toaster, type ToasterProps } from '@/components/ui/toast'\n"),
    ],
  }),
  componentSource('progress', 'Progress primitive wrapper', progressSource, {
    dependencies: ['@fictjs/radix-ui', '@fictjs/id'],
  }),
]
