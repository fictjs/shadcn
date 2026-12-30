import type { Code, Definition, FootnoteDefinition, Nodes } from 'mdast'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { gfm } from 'micromark-extension-gfm'
import remend from 'remend'
import { prop, type FictNode } from 'fict'
import { reactive } from 'fict/advanced'
import { Fragment, jsx } from 'fict/jsx-runtime'
import { useId } from '@fictjs/id'

export interface MarkdownCodeProps {
  code: string
  language: string
  meta: string
  incomplete: boolean
}

export interface MarkdownOptions {
  /** Use the optional Typeset stylesheet on the Markdown root and scroll wide tables. */
  typeset?: boolean
  mode?: 'static' | 'streaming'
  allowImages?: boolean
  identifierPrefix?: string
  components?: {
    code?: (props: MarkdownCodeProps) => FictNode
  }
}

export interface MarkdownProps extends MarkdownOptions {
  children?: string | (() => string)
  value?: string | (() => string)
  class?: string
  className?: string
  dir?: 'auto' | 'ltr' | 'rtl'
  isAnimating?: boolean
}

// Only parsed text and a fixed set of attributes reach the JSX renderer.
function destination(value: string, image: boolean) {
  const href = value.trim()
  if (!href || /[\p{Cc}\\]/u.test(href)) return
  try {
    const url = new URL(href, 'https://example.org/')
    if (url.username || url.password) return
    if (url.protocol === 'https:' || url.protocol === 'http:') return href
    if (!image && (url.protocol === 'mailto:' || url.protocol === 'tel:')) return href
  } catch {
    return
  }
}

function incompleteFence(node: Code, text: string) {
  if (!node.position) return false
  const raw = text.slice(node.position.start.offset, node.position.end.offset)
  const opening = /^(`{3,}|~{3,})/.exec(raw)?.[1]
  if (!opening) return false
  const closing = /(?:\r\n?|\n)[\t >]*(`+|~+)[ \t]*$/.exec(raw)?.[1]
  return !closing || closing[0] !== opening[0] || closing.length < opening.length
}

function defaultCode(props: MarkdownCodeProps) {
  return jsx('pre', {
    'data-incomplete': props.incomplete || undefined,
    children: jsx('code', { 'data-language': props.language, children: props.code }),
  })
}

/** Render an untrusted Markdown string as Fict nodes. Raw HTML remains text. */
export function renderMarkdown(value: string, options: MarkdownOptions = {}): FictNode {
  const parse = (text: string) => fromMarkdown(text, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] })
  let source = value
  let tree = parse(source)
  if (options.mode === 'streaming') {
    // Complete only the trailing paragraph. Never rewrite a partial code sample,
    // including tilde fences, indented blocks and nested blockquotes.
    let tail: Nodes | undefined = tree
    while (tail && 'children' in tail && tail.type !== 'paragraph') tail = tail.children.at(-1)
    const start = tail?.position?.start.offset
    if (tail?.type === 'paragraph' && start !== undefined) {
      const repaired = remend(value.slice(start), { linkMode: 'text-only' })
      if (repaired !== value.slice(start)) {
        source = value.slice(0, start) + repaired
        tree = parse(source)
      }
    }
  }
  const links = new Map<string, Definition>()
  const notes = new Map<string, FootnoteDefinition>()
  const references = new Map<string, number>()
  const prefix = (options.identifierPrefix ?? 'markdown') + '-fn-'

  function index(node: Nodes) {
    if (node.type === 'definition' && !links.has(node.identifier)) links.set(node.identifier, node)
    if (node.type === 'footnoteDefinition' && !notes.has(node.identifier)) notes.set(node.identifier, node)
    if (node.type === 'footnoteReference' && !references.has(node.identifier)) {
      references.set(node.identifier, references.size + 1)
    }
    if ('children' in node) node.children.forEach(index)
  }
  index(tree)

  function render(node: Nodes): FictNode {
    const children = () => 'children' in node ? node.children.map(render) : null
    switch (node.type) {
      case 'text':
      case 'html':
        return node.value
      case 'paragraph': return jsx('p', { children: children() })
      case 'heading': return jsx('h' + node.depth, { children: children() })
      case 'emphasis': return jsx('em', { children: children() })
      case 'strong': return jsx('strong', { children: children() })
      case 'delete': return jsx('del', { children: children() })
      case 'break': return jsx('br', {})
      case 'thematicBreak': return jsx('hr', {})
      case 'blockquote': return jsx('blockquote', { children: children() })
      case 'inlineCode': return jsx('code', { children: node.value })
      case 'code':
        return jsx(options.components?.code ?? defaultCode, {
          code: node.value,
          language: node.lang ?? '',
          meta: node.meta ?? '',
          incomplete: incompleteFence(node, source),
        })
      case 'list':
        return jsx(node.ordered ? 'ol' : 'ul', { start: node.start ?? undefined, children: children() })
      case 'listItem': {
        const task = typeof node.checked === 'boolean'
        const checkbox = task ? jsx('input', {
          type: 'checkbox', disabled: true, checked: node.checked, 'aria-label': 'Task completed',
        }) : null
        return jsx('li', { 'data-task': task || undefined, children: [checkbox, ...node.children.map(render)] })
      }
      case 'image':
      case 'imageReference': {
        const target = node.type === 'image' ? node : links.get(node.identifier)
        const src = target && destination(target.url, true)
        if (!src || options.allowImages === false) return node.alt ?? ''
        return jsx('img', { src, alt: node.alt ?? '', title: target?.title ?? undefined, loading: 'lazy', referrerPolicy: 'no-referrer' })
      }
      case 'link':
      case 'linkReference': {
        const target = node.type === 'link' ? node : links.get(node.identifier)
        const href = target && destination(target.url, false)
        if (!href) return children()
        return jsx('a', { href, title: target?.title ?? undefined, rel: 'noreferrer', children: children() })
      }
      case 'table': {
        const rows = node.children.map((row, i) => jsx('tr', {
          children: row.children.map((cell, column) => jsx(i ? 'td' : 'th', {
            scope: i ? undefined : 'col',
            style: { textAlign: node.align?.[column] ?? 'start' },
            children: cell.children.map(render),
          })),
        }))
        const wrapper = options.typeset ? { class: 'typeset-scroll' } : { 'data-slot': 'markdown-table' }
        return jsx('div', { ...wrapper, children: jsx('table', {
          children: [jsx('thead', { children: rows[0] }), jsx('tbody', { children: rows.slice(1) })],
        }) })
      }
      case 'footnoteReference': {
        const number = references.get(node.identifier)
        return jsx('sup', { children: jsx('a', { href: '#' + prefix + number, children: number }) })
      }
      default: return null
    }
  }

  const body = tree.children.map(render)
  if (references.size) {
    body.push(jsx('ol', {
      'aria-label': 'Footnotes',
      children: Array.from(references, ([id, number]) => jsx('li', {
        id: prefix + number, children: notes.get(id)?.children.map(render),
      })),
    }))
  }
  return jsx(Fragment, { children: body })
}

export function Markdown(props: MarkdownProps): FictNode {
  const unique = useId()
  return jsx('div', {
    'data-slot': 'markdown',
    class: prop(() => {
      const name = props.className ?? props.class
      return props.typeset ? name ? 'typeset ' + name : 'typeset' : name
    }),
    dir: prop(() => props.dir),
    'aria-busy': prop(() => props.isAnimating),
    children: reactive(() => {
      const source = props.value ?? props.children ?? ''
      return renderMarkdown(typeof source === 'function' ? source() : source, {
        identifierPrefix: props.identifierPrefix ?? unique(),
        mode: props.mode ?? (props.isAnimating ? 'streaming' : 'static'),
        allowImages: props.allowImages,
        typeset: props.typeset,
        components: props.components,
      })
    }),
  })
}
