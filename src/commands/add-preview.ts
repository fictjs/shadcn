import { createPatch } from 'diff'
import { planInstallation } from './plan'
import type { AddOptions } from './add'

export interface AddPreviewOptions extends AddOptions {
  view?: true | string
  diff?: true | string
}

// Path filters only select among already resolved targets. They are never read
// from the filesystem as additional user-supplied paths.
export async function runAddPreview(options: AddPreviewOptions): Promise<string> {
  if (options.view && options.diff) throw new Error('Choose either --view or --diff.')
  const { files, stylesheet, environment } = await planInstallation({ ...options, overwrite: true })
  const candidates = [...files, ...environment, ...(stylesheet ? [stylesheet] : [])]
  const filter = options.diff ?? options.view
  const match = typeof filter === 'string' ? filter.replaceAll('\\', '/').replace(/^\.\//, '') : ''
  const exact = candidates.filter(file => file.relativePath === match)
  const selected = exact.length ? exact : candidates.filter(file => file.relativePath.includes(match))
  if (!selected.length && match) throw new Error(`No file matching "${match}" found.`)
  const output = selected.flatMap(({ relativePath, current, content }) => {
    if (!options.diff) return [`--- ${relativePath}\n${content}`]
    if (current === content) return []
    return [createPatch(relativePath, current ?? '', content, current === null ? 'new' : 'local', 'registry')]
  })
  return output.join('\n') || 'No changes.'
}
