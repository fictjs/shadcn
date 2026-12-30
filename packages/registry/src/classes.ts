import { children, parseSource } from './syntax'
import type { Node, ObjectProperty, StringLiteral, TemplateLiteral } from '@babel/types'

// A ':' in an arbitrary variant, custom property or quoted value is not a separator.
export function splitUtility(token: string): [string, string] {
  let start = 0
  let depth = 0
  let quote = ''
  for (let index = 0; index < token.length; index++) {
    const char = token[index]
    if (char === '\\') index++
    else if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    else if (char === ':' && depth === 0) start = index + 1
  }
  return [token.slice(0, start), token.slice(start)]
}

const menuSides = new Set(['ContextMenuContent', 'ContextMenuSubContent', 'DropdownMenuSubContent'])
const classProps = new Set(['class', 'className'])
const joins = new Set(['cn', 'clsx', 'twMerge', 'classNames'])

function properties(node?: Node | null): ObjectProperty[] {
  return node?.type === 'ObjectExpression'
    ? node.properties.filter((property): property is ObjectProperty => property.type === 'ObjectProperty' && !property.computed)
    : []
}

function propertyName({ key }: ObjectProperty) {
  return key.type === 'Identifier' ? key.name : key.type === 'StringLiteral' ? key.value : ''
}

type Literal = StringLiteral | TemplateLiteral

function escapeReplacement(value: string, delimiter: string, attribute: boolean) {
  if (attribute) {
    // JSX attribute literals use entities, whereas expression literals use JS escapes.
    return value.replace(/&(?=(?:#\d+|#x[\da-f]+|[a-z]+);)/gi, '&amp;').replaceAll(delimiter, delimiter === '"' ? '&quot;' : '&#39;')
  }
  const text = JSON.stringify(value).slice(1, -1)
  if (delimiter === '"') return text
  const content = text.replaceAll('\\"', '"')
  if (delimiter === "'") return content.replaceAll("'", "\\'")
  return content.replaceAll('`', '\\`').replaceAll('${', '\\${')
}

/** Visit only static class literals. Dynamic interpolations stay verbatim. */
export function rewriteClassLiterals(
  source: string,
  file: string,
  transform: (classes: string) => string,
  transformSide?: (side: string) => string,
): string {
  const { program } = parseSource(source, file)
  const edits = new Map<Literal, string>()
  function literal(node: Literal, side = false, attribute = false) {
    const original = node.type === 'StringLiteral' ? node.value : node.quasis[0].value.cooked
    if (original == null) return
    const result = side ? transformSide?.(original) : transform(original)
    if (typeof result !== 'string' || result === original) return
    edits.set(node, escapeReplacement(result, source[node.start!], attribute))
  }

  function classes(node?: Node | null) {
    if (!node) return
    switch (node.type) {
      case 'StringLiteral': literal(node); break
      case 'TemplateLiteral': if (!node.expressions.length) literal(node); break
      case 'JSXExpressionContainer':
      case 'TSAsExpression':
      case 'TSSatisfiesExpression': classes(node.expression); break
      case 'ArrayExpression': node.elements.forEach(classes); break
      case 'BinaryExpression':
        if (node.operator === '+') {
          // A whitespace boundary ensures the other expression cannot
          // complete this token (for example 'bg-primary' + '/50').
          if (node.left.type === 'StringLiteral' && /\s$/.test(node.left.value)) literal(node.left)
          if (node.right.type === 'StringLiteral' && /^\s/.test(node.right.value)) literal(node.right)
        }
        break
      case 'ConditionalExpression': classes(node.consequent); classes(node.alternate); break
      case 'LogicalExpression':
        if (node.operator !== '&&') classes(node.left)
        classes(node.right)
        break
      case 'ObjectExpression':
        for (const { key } of properties(node)) if (key.type === 'StringLiteral') literal(key)
        break
    }
  }

  function visit(node: Node, menu = false) {
    if (node.type === 'FunctionDeclaration') menu = menuSides.has(node.id?.name ?? '')
    else if (node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression' || node.type === 'ObjectMethod' || node.type === 'ClassMethod') menu = false
    if (menu && node.type === 'ObjectPattern') {
      for (const prop of node.properties) {
        if (prop.type !== 'ObjectProperty' || prop.computed || propertyName(prop) !== 'side') continue
        const { value } = prop
        if (value.type === 'AssignmentPattern' && value.right.type === 'StringLiteral') literal(value.right, true)
      }
    }
    if (node.type === 'JSXOpeningElement') {
      const tag = node.name.type === 'JSXIdentifier' ? node.name.name : ''
      const logicalSide = menuSides.has(tag)
      for (const attr of node.attributes) {
        if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue
        const name = attr.name.name
        const value = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
        if (classProps.has(name) || (tag === 'ChartTooltipContent' && (name === 'labelClass' || name === 'labelClassName'))) {
          if (attr.value?.type === 'StringLiteral') literal(attr.value, false, true)
          else classes(value)
        }
        if (name === 'render') for (const prop of properties(value)) if (classProps.has(propertyName(prop))) classes(prop.value)
        if ((tag === 'ChartLegend' || tag === 'ChartTooltipContent') && name === 'items' && value?.type === 'ArrayExpression') {
          for (const item of value.elements) {
            for (const prop of properties(item)) if (propertyName(prop) === 'colorClass') classes(prop.value)
          }
        }
        if (name === 'classNames') for (const entry of properties(value)) classes(entry.value)
        if (logicalSide && name === 'side' && value?.type === 'StringLiteral') literal(value, true)
      }
    }
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      const name = node.callee.name
      if (joins.has(name)) node.arguments.forEach(classes)
      if (name === 'mergeProps') {
        for (const argument of node.arguments) {
          for (const prop of properties(argument)) if (classProps.has(propertyName(prop))) classes(prop.value)
        }
      }
      if (name === 'cva') {
        const [base, options] = node.arguments
        classes(base)
        for (const prop of properties(options)) {
          if (propertyName(prop) === 'variants') {
            for (const variant of properties(prop.value)) {
              for (const choice of properties(variant.value)) classes(choice.value)
            }
          }
          if (propertyName(prop) === 'compoundVariants' && prop.value.type === 'ArrayExpression') {
            for (const item of prop.value.elements) {
              for (const entry of properties(item)) if (classProps.has(propertyName(entry))) classes(entry.value)
            }
          }
        }
      }
    }
    for (const child of children(node)) visit(child, menu)
  }

  visit(program)
  let output = ''
  let offset = 0
  for (const [node, replacement] of [...edits].sort(([a], [b]) => a.start! - b.start!)) {
    output += source.slice(offset, node.start! + 1) + replacement
    offset = node.end! - 1
  }
  return output + source.slice(offset)
}
