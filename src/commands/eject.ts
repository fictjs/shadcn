import { createRequire } from 'node:module'
import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'

import fallback from '../../templates/tailwind.css.txt?raw'
import { loadConfig } from '../core/config'
import { readJsonFile, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { detectPackageManager, findProjectRoot, removeCliDependency } from '../core/project'

export interface EjectOptions {
  cwd?: string
  dryRun?: boolean
  silent?: boolean
  yes?: boolean
  keepDependency?: boolean
}

const cli = '@fictjs/shadcn'
const sheet = cli + '/tailwind.css'

async function inlineStyles(source: string, resolve: NodeJS.RequireResolve, file: string) {
  const { parse } = await import('postcss')
  const bom = source.startsWith('\uFEFF') ? '\uFEFF' : ''
  const css = source.slice(bom.length)
  const root = parse(css, { from: file })
  const imports = root.nodes.filter(node => node.type === 'atrule' && node.name === 'import')
  const matches = imports.filter(node => node.type === 'atrule' &&
    /^(['"])@fictjs\/shadcn\/tailwind\.css\1$/.test(node.params))
  if (!matches.length) throw new Error('No standalone @import "' + sheet + '" found. New Fict projects already inline the utilities.')
  if (matches.length > 1 || imports.some(node => node.type === 'atrule' && node.params.includes(sheet) && node !== matches[0])) {
    throw new Error('Resolve duplicate or conditional Fict utility imports before ejecting.')
  }
  let installed: string | undefined
  try {
    installed = resolve(sheet)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'MODULE_NOT_FOUND') throw error
  }
  const utilities = installed ? await readFile(installed, 'utf8') : fallback
  parse(utilities)
  const eol = css.includes('\r\n') ? '\r\n' : '\n'
  const inline = '/* Inlined from ' + sheet + ' */' + eol + utilities.trim().replace(/\r?\n/g, eol)
  const target = matches[0].source!
  const start = target.start!.offset
  const end = target.end!.offset
  const last = imports.at(-1)!.source!.end!.offset
  // Keep the other imports before any rules in the inlined stylesheet.
  if (last === end) return bom + css.slice(0, start) + inline + css.slice(end)
  return bom + css.slice(0, start) + css.slice(end, last) + eol + inline + css.slice(last)
}

export async function runEject(options: EjectOptions = {}) {
  const root = await findProjectRoot(options.cwd ?? process.cwd())
  const config = await loadConfig(root)
  const file = resolvePathWithinRoot(root, config.css)
  const manifest = path.join(root, 'package.json')
  const project = await readJsonFile<Record<string, Record<string, string>>>(manifest)
  const remove = !options.keepDependency && Boolean(project.dependencies?.[cli] ?? project.devDependencies?.[cli])
  const original = await readFile(file, 'utf8')
  const content = await inlineStyles(original, createRequire(manifest).resolve, file)
  const summary = 'Inline ' + sheet + ' into ' + config.css + (remove ? ' and remove ' + cli : '')
  const log = (message: string) => { if (!options.silent) console.log(message) }
  if (options.dryRun) {
    log(summary)
    return { css: config.css, remove, written: false }
  }
  if (!options.yes) {
    if (!process.stdin.isTTY) throw new Error('Use --yes to eject non-interactively or --dry-run to preview.')
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    try {
      const answer = await prompt.question(summary + '? [y/N] ')
      if (!/^y(?:es)?$/i.test(answer.trim())) return { css: config.css, remove, written: false }
    } finally {
      prompt.close()
    }
  }
  await upsertTextFile(root, config.css, content)
  if (remove) {
    try {
      await removeCliDependency(await detectPackageManager(root), root, options.silent)
    } catch (error) {
      if (await readFile(file, 'utf8') === content) await upsertTextFile(root, config.css, original)
      throw error
    }
  }
  log('Inlined utilities in ' + config.css + (remove ? ' and removed ' + cli : ''))
  return { css: config.css, remove, written: true }
}
