import { parse } from '@babel/parser'
import type { Node } from '@babel/types'

export function parseSource(source: string, file: string) {
  return parse(source, {
    sourceType: 'unambiguous', sourceFilename: file, allowReturnOutsideFunction: true,
    plugins: ['typescript', 'decorators-legacy', ...(/\.[cm]?ts$/i.test(file) ? [] : ['jsx' as const])],
  })
}

export function children(node: Node): Node[] {
  return Object.values(node).flat().filter(child => child && typeof child.type === 'string')
}

export function walk(node: Node, visit: (node: Node) => void) {
  visit(node)
  for (const child of children(node)) walk(child, visit)
}

export interface Edit {
  start: number
  end: number
  text: string
}

export function editSource(source: string, edits: Edit[]) {
  let cursor = 0
  let text = ''
  for (const edit of edits.sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (edit.start < cursor || edit.end < edit.start) throw new Error('Overlapping source edits.')
    text += source.slice(cursor, edit.start) + edit.text
    cursor = edit.end
  }
  return text + source.slice(cursor)
}
