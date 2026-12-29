import type { FictNode } from 'fict'
import { jsx } from 'fict/jsx-runtime'
import type { GrammarState, HighlighterCore } from 'shiki/core'

const grammars = {
  shellscript: () => import('shiki/langs/shellscript.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
}
type Grammar = keyof typeof grammars
const aliases = new Map<string, Grammar>([
  ['js', 'javascript'], ['md', 'markdown'], ['py', 'python'], ['ts', 'typescript'],
  ['yml', 'yaml'], ['bash', 'shellscript'], ['sh', 'shellscript'], ['shell', 'shellscript'],
  ['zsh', 'shellscript'],
])

export type CodeHighlighter = {
  highlight: (code: string, state?: GrammarState) => { lines: FictNode[][]; state?: GrammarState }
}

let engine: Promise<HighlighterCore> | undefined
const loaders = new Map<string, Promise<CodeHighlighter>>()

async function createEngine() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'), import('shiki/engine/javascript'),
  ])
  return createHighlighterCore({
    engine: createJavaScriptRegexEngine({ forgiving: true }),
    themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
    langs: [],
  })
}

async function prepare(lang: Grammar | 'ansi'): Promise<CodeHighlighter> {
  engine ??= createEngine().catch(error => {
    engine = undefined
    throw error
  })
  const shiki = await engine
  if (lang !== 'ansi' && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(grammars[lang])
  }
  return {
    highlight(code, state) {
      const tokenize = (source: string) => shiki.codeToTokens(source, {
        lang,
        themes: { light: 'github-light', dark: 'github-dark' },
        defaultColor: false,
        grammarState: state,
      }).tokens
      const tokens = lang === 'ansi' ? code.split('\n').flatMap(tokenize) : tokenize(code)
      return {
        // Text children keep arbitrary code inert, including HTML and closing tags.
        lines: tokens.map(line => line.map(token => jsx('span', {
          class: 'text-[color:var(--shiki-light)] dark:text-[color:var(--shiki-dark)]',
          style: token.htmlStyle,
          children: token.content,
        }))),
        state: lang === 'ansi' ? undefined : shiki.getLastGrammarState(tokens),
      }
    },
  }
}

export async function loadHighlighter(language: string): Promise<CodeHighlighter | null> {
  const name = language.trim().toLowerCase()
  const lang = aliases.get(name) ?? (name === 'ansi' || Object.hasOwn(grammars, name) ? name as Grammar | 'ansi' : null)
  if (!lang) return null
  let loader = loaders.get(lang)
  if (!loader) {
    loader = prepare(lang).catch(error => {
      loaders.delete(lang)
      throw error
    })
    loaders.set(lang, loader)
  }
  return loader
}

export async function highlightCode(code: string, language: string) {
  return (await loadHighlighter(language))?.highlight(code).lines ?? null
}
