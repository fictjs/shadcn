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
