import { parse } from '@babel/parser'
import type { Node, ObjectProperty, StringLiteral } from '@babel/types'

// Logical equivalents for shadcn utilities, adapted from shadcn/ui (MIT).
const logical = new Map([
  ['ml', 'ms'], ['mr', 'me'], ['pl', 'ps'], ['pr', 'pe'],
  ['left', 'start'], ['right', 'end'], ['inset-l', 'inset-inline-start'], ['inset-r', 'inset-inline-end'],
  ['rounded-tl', 'rounded-ss'], ['rounded-tr', 'rounded-se'], ['rounded-bl', 'rounded-es'], ['rounded-br', 'rounded-ee'],
  ['rounded-l', 'rounded-s'], ['rounded-r', 'rounded-e'], ['border-l', 'border-s'], ['border-r', 'border-e'],
  ['scroll-ml', 'scroll-ms'], ['scroll-mr', 'scroll-me'], ['scroll-pl', 'scroll-ps'], ['scroll-pr', 'scroll-pe'],
])
const fixed = new Map([
  ['text-left', 'text-start'], ['text-right', 'text-end'], ['float-left', 'float-start'], ['float-right', 'float-end'],
  ['clear-left', 'clear-start'], ['clear-right', 'clear-end'], ['origin-left', 'origin-start'], ['origin-right', 'origin-end'],
  ['origin-top-left', 'origin-top-start'], ['origin-top-right', 'origin-top-end'],
  ['origin-bottom-left', 'origin-bottom-start'], ['origin-bottom-right', 'origin-bottom-end'],
  ['cn-rtl-flip', 'rtl:rotate-180'],
])
const opposite = new Map([['cursor-w-resize', 'cursor-e-resize'], ['cursor-e-resize', 'cursor-w-resize']])

// A ':' in an arbitrary variant, custom property or quoted value is not a separator.
function splitUtility(token: string): [string, string] {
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

function mapUtility(variants: string, value: string): string {
  const exact = fixed.get(value)
  if (exact) return exact
  if (variants.includes('data-[side=inline-start]')) {
    value = value.replace(/^(slide-in-from|slide-out-to)-right(?=[-/]|$)/, '$1-end')
  } else if (variants.includes('data-[side=inline-end]')) {
    value = value.replace(/^(slide-in-from|slide-out-to)-left(?=[-/]|$)/, '$1-start')
  }
  const sign = value.startsWith('-') ? '-' : ''
  const positive = value.slice(sign.length)
  for (const [key, replacement] of logical) {
    if (!positive.startsWith(key + '-') && !(positive === key && /^(?:rounded|border)-/.test(key))) continue
    if ((key === 'left' || key === 'right') && /data-\[side=(?:left|right)\]/.test(variants)) return value
    return sign + replacement + positive.slice(key.length)
  }
  return value
}

/** Enable direction-sensitive utilities while keeping repeated migrations stable. */
export function applyRtlMapping(input: string): string {
  return mapClasses(input, false)
}

function mapClasses(input: string, portable: boolean): string {
  const present = new Set(input.split(/\s+/))
  return input.replace(/\S+/g, token => {
    const [variants, raw] = splitUtility(token)
    if (!raw || /(?:^|:)(?:rtl|ltr):/.test(variants)) return token
    const leading = raw.startsWith('!') ? '!' : ''
    const trailing = raw.endsWith('!') ? '!' : ''
    const value = raw.slice(leading.length, raw.length - trailing.length)
    let reversed = opposite.get(value)
    if (/^-?translate-x-/.test(value)) reversed = value.startsWith('-') ? value.slice(1) : '-' + value
    const spacing = value.match(/^(space|divide)-x(?:-(?!reverse$).+)?$/)
    if (spacing) reversed = spacing[1] + '-x-reverse'
    let mapped = mapUtility(variants, value)
    // Standalone projects can run this codemod without installing extra
    // logical origin, inset or animation plugins on top of Tailwind v4.
    if (portable && mapped !== value) {
      mapped = mapped.replace(/^(-?)inset-inline-(start|end)-/, '$1$2-')
      if (/^origin-(?:(?:top|bottom)-)?(?:start|end)$/.test(mapped)
        || /^slide-(?:in-from|out-to)-(?:start|end)(?=[-/]|$)/.test(mapped)) {
        reversed = value.replace(/-(left|right)(?=[-/]|$)/, (_, side) => side === 'left' ? '-right' : '-left')
      }
    }
    if (reversed) {
      const extra = 'rtl:' + variants + leading + reversed + trailing
      if (present.has(extra)) return token
      present.add(extra)
      return token + ' ' + extra
    }
    return variants + leading + mapped + trailing
  })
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

function children(node: Node): Node[] {
  return Object.values(node).flat().filter(child => child && typeof child.type === 'string')
}

/**
 * Edit only literal ranges. Never reprint TSX, comments, user text or JS
 * expressions. Menu primitives accept logical start/end on these components.
 */
export function transformDirection(source: string, rtl = true, file = 'source.tsx'): string {
  if (!rtl) return source
  const parsed = parse(source, {
    sourceType: 'unambiguous', sourceFilename: file, allowReturnOutsideFunction: true,
    plugins: ['typescript', 'decorators-legacy', ...(/\.[cm]?ts$/i.test(file) ? [] : ['jsx' as const])],
  })
  const edits = new Map<StringLiteral, string>()
  function literal(node: StringLiteral, side = false) {
    const original = source.slice(node.start! + 1, node.end! - 1)
    const result = side ? ({ right: 'inline-end', left: 'inline-start' } as Record<string, string>)[original] : mapClasses(original, true)
    if (typeof result === 'string' && result !== original) edits.set(node, result)
  }

  function classes(node?: Node | null) {
    if (!node) return
    switch (node.type) {
      case 'StringLiteral': literal(node); break
      case 'JSXExpressionContainer':
      case 'TSAsExpression':
      case 'TSSatisfiesExpression': classes(node.expression); break
      case 'ArrayExpression': node.elements.forEach(classes); break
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
      const logicalSide = node.name.type === 'JSXIdentifier' && menuSides.has(node.name.name)
      for (const attr of node.attributes) {
        if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue
        const name = attr.name.name
        const value = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
        if (classProps.has(name)) classes(value)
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

  visit(parsed.program)
  let output = ''
  let offset = 0
  for (const [node, replacement] of [...edits].sort(([a], [b]) => a.start! - b.start!)) {
    output += source.slice(offset, node.start! + 1) + replacement
    offset = node.end! - 1
  }
  return output + source.slice(offset)
}
