import { children, editSource, parseSource, type Edit } from '../../packages/registry/src/syntax'

/**
 * Move a base-style component's children into its self-closing render host.
 * Work inside out so a nested menu trigger or link is transformed exactly once.
 */
export function transformRender(source: string, { style, file = 'source.tsx' }: { style?: string; file?: string } = {}) {
  if ((style && !style.startsWith('base-')) || !source.includes('render')) return source
  const { program } = parseSource(source, file)
  function visit(node: Parameters<typeof children>[0]): Edit[] {
    const edits = children(node).flatMap(visit)
    if (node.type !== 'JSXElement' || !node.closingElement) return edits
    const opening = node.openingElement
    const attributes = opening.attributes
    const render = attributes.find(attr => attr.type === 'JSXAttribute' && attr.name.name === 'render')
    if (render?.type !== 'JSXAttribute' || render.value?.type !== 'JSXExpressionContainer') return edits
    const expression = render.value.expression
    if (expression.type !== 'JSXElement' || !expression.openingElement.selfClosing) return edits
    const host = expression.openingElement
    if ([...attributes, ...host.attributes].some(attr => attr.type === 'JSXAttribute' && attr.name.name === 'children')) return edits
    if (!node.children.some(child => child.type !== 'JSXText' || child.value.trim())) return edits

    function range(start: number, end: number) {
      const nested = edits.filter(edit => edit.start >= start && edit.end <= end)
        .map(edit => ({ ...edit, start: edit.start - start, end: edit.end - start }))
      return editSource(source.slice(start, end), nested)
    }
    const name = source.slice(host.name.start!, host.name.end!)
    const text = range(node.start!, host.end! - 2).trimEnd() + '>' +
      range(opening.end!, node.closingElement.start!) + '</' + name + '>' + range(host.end!, opening.end! - 1) + ' />'
    return [{ start: node.start!, end: node.end!, text }]
  }
  return editSource(source, visit(program))
}
