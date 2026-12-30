// Read the reference catalog as data. Never import the website or run its scripts.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { argv } from 'node:process'
import { URL } from 'node:url'
import postcss from 'postcss'
import ts from 'typescript'

if (!argv[2]) throw new Error('Pass a local shadcn-ui/ui checkout.')
const registry = path.join(argv[2], 'apps/v4/registry')
const input = path.join(registry, 'styles.tsx')
const source = ts.createSourceFile(input, readFileSync(input, 'utf8'), ts.ScriptTarget.Latest)
const styles = []
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(source) === 'STYLES') {
    let list = node.initializer
    while (ts.isAsExpression(list) || ts.isSatisfiesExpression(list)) list = list.expression
    if (!ts.isArrayLiteralExpression(list)) throw new Error('Expected a literal STYLES array.')
    for (const entry of list.elements) {
      const field = name => {
        const item = entry.properties.find(prop => prop.name?.text === name)?.initializer
        if (!item || !ts.isStringLiteral(item)) throw new Error(`Expected a literal ${name}.`)
        return item.text
      }
      styles.push({ name: field('name'), title: field('title'), description: field('description') })
    }
  }
  ts.forEachChild(node, visit)
}
visit(source)
if (!styles.length || new Set(styles.map(style => style.name)).size !== styles.length) {
  throw new Error('Empty or duplicate style catalog.')
}

// One class map works for both directions, including nested direction providers.
// Keep centered positions and explicitly physical slide edges in physical coordinates.
const logical = {
  ml: 'ms', mr: 'me', pl: 'ps', pr: 'pe', left: 'start', right: 'end',
  'text-left': 'text-start', 'text-right': 'text-end', 'border-l': 'border-s', 'border-r': 'border-e',
  'rounded-l': 'rounded-s', 'rounded-r': 'rounded-e', 'rounded-tl': 'rounded-ss',
  'rounded-tr': 'rounded-se', 'rounded-bl': 'rounded-es', 'rounded-br': 'rounded-ee',
}

function logicalClass(key, value) {
  if (['cn-drawer-content', 'cn-drawer-popup', 'cn-sheet-content'].includes(key)) return value
  if (/(?:^|:)(?:left|right)-1\/2$/.test(value)) return value
  const at = value.lastIndexOf(':') + 1
  return value.slice(0, at) + value.slice(at).replace(
    /^(-?)(ml|mr|pl|pr|left|right|text-left|text-right|border-[lr]|rounded-[tb]?[lr])(?=-|!|$)/,
    (_, sign, utility) => sign + logical[utility],
  )
}

function readRules(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Invalid style name.')
  const file = path.join(registry, 'styles', `style-${name}.css`)
  const root = postcss.parse(readFileSync(file, 'utf8'), { from: file })
  const [scope, extra] = root.nodes.filter(node => node.type !== 'comment')
  if (extra || scope?.selector !== '.style-' + name) throw new Error(`Unexpected scope in ${file}`)
  const classes = {}
  for (const node of scope.nodes) {
    if (node.type === 'comment') continue
    const match = /^(\.cn-[\w-]+)(:has\(> \[data-slot=questionnaire-choices\]\))?$/.exec(node.selector)
    if (!match) throw new Error(`Unrecognized style selector ${node.selector}`)
    const key = match[1].slice(1)
    const values = []
    for (const rule of node.nodes) {
      if (rule.type === 'comment') continue
      if (rule.type !== 'atrule' || rule.name !== 'apply') throw new Error(`Unexpected rule ${rule}`)
      for (const value of rule.params.trim().split(/\s+/)) {
        // A checked switch moves towards the inline end in both directions.
        if (key === 'cn-switch-thumb' && value.includes('data-checked:translate-x-')) {
          values.push('rtl:' + value.replace(':translate-x-', ':-translate-x-'))
        }
        // The conditional card layout must not affect other card content.
        const utility = logicalClass(key, value)
        values.push(match[2] ? `[&:has(>_[data-slot=questionnaire-choices])]:${utility}` : utility)
      }
    }
    if (values.length) classes[key] = [classes[key], ...values].filter(Boolean).join(' ')
  }
  return classes
}

function write(name, data) {
  writeFileSync(new URL('../packages/styles/src/' + name, import.meta.url), JSON.stringify(data, null, 2) + '\n')
}
write('catalog.json', styles)
const maps = Object.fromEntries(styles.map(({ name }) => [name, readRules(name)]))
write('classes.json', maps)
const translucent = new Set(Object.values(maps).map(map => map['cn-menu-translucent']))
if (translucent.size !== 1 || !translucent.values().next().value) throw new Error('Expected a shared menu treatment.')
write('menu.json', { translucent: maps.vega['cn-menu-translucent'] })
