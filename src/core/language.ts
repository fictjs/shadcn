import { javascriptPath } from '../../packages/registry/src/javascript'
import { exists, resolvePathWithinRoot } from './io'
import type { FictcnConfig } from './types'

export function projectSourcePath(file: string, config: FictcnConfig) {
  return config.tsx === false ? javascriptPath(file) : file
}

// Mixed projects keep their existing tsconfig. A plain JS application can
// use jsconfig without an adjacent tsconfig overriding its alias settings.
export async function projectLanguageConfig(root: string, tsx = true) {
  if (tsx || await exists(resolvePathWithinRoot(root, 'tsconfig.json'))) return 'tsconfig.json'
  return 'jsconfig.json'
}
