import type { AddResult, FictcnConfig } from '../core/types'
import { installEntries } from './install'

export interface AddOptions {
  silent?: boolean
  components: string[]
  config?: Partial<FictcnConfig>
  useCache?: boolean
  all?: boolean
  path?: string
  cwd?: string
  overwrite?: boolean
  skipInstall?: boolean
  dryRun?: boolean
}

export async function runAdd(options: AddOptions): Promise<AddResult> {
  if (!options.all && !options.components.length) throw new Error('Please provide at least one component name.')
  return installEntries(options)
}
