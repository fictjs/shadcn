import type { AddResult } from '../core/types'
import { installEntries } from './install'

export interface BlockInstallOptions {
  blocks: string[]
  cwd?: string
  overwrite?: boolean
  skipInstall?: boolean
  dryRun?: boolean
}

export async function runBlocksInstall(options: BlockInstallOptions): Promise<AddResult> {
  if (options.blocks.length === 0) {
    throw new Error('Please provide at least one block name.')
  }

  const { blocks, ...rest } = options
  return installEntries({ ...rest, components: blocks }, 'blocks')
}
