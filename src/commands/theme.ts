import type { AddResult } from '../core/types'
import { installEntries } from './install'

export interface ThemeApplyOptions {
  themes: string[]
  cwd?: string
  overwrite?: boolean
  dryRun?: boolean
}

export async function runThemeApply(options: ThemeApplyOptions): Promise<AddResult> {
  if (options.themes.length === 0) {
    throw new Error('Please provide at least one theme name.')
  }

  const { themes, ...rest } = options
  return installEntries({ ...rest, components: themes, skipInstall: true }, 'themes')
}
