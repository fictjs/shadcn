import { createEffect, type FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { loadHighlighter, type CodeHighlighter } from '@/lib/highlighter'

type Source = string | (() => string)
const read = (source: Source) => typeof source === 'function' ? source() : source

// Only re-tokenize the last, incomplete line of a streaming response. The
// grammar state belongs to the completed prefix and never crosses languages.
function streamingLines() {
  let previous: CodeHighlighter | null = null
  let prefix = ''
  let lines: FictNode[][] = []
  let state: Parameters<CodeHighlighter['highlight']>[1]
  return (code: string, highlighter: CodeHighlighter | null): FictNode[] => {
    if (previous !== highlighter || !code.startsWith(prefix)) {
      previous = highlighter
      prefix = ''
      lines = []
      state = undefined
    }
    if (!highlighter) return code.split('\n')
    const end = code.lastIndexOf('\n') + 1
    if (end > prefix.length) {
      const next = highlighter.highlight(code.slice(prefix.length, end - 1), state)
      prefix = code.slice(0, end)
      state = next.state
      lines.push(...next.lines)
    }
    return [...lines, highlighter.highlight(code.slice(end), state).lines[0] ?? []]
  }
}

function subscribe(language: string, set: (next: { language: string; highlighter: CodeHighlighter }) => void) {
  if (!language || typeof window === 'undefined') return
  let alive = true
  void loadHighlighter(language).then(highlighter => {
    if (alive && highlighter) set({ language, highlighter })
  }).catch(() => { /* Offline or unsupported grammars retain the plain text. */ })
  return () => { alive = false }
}

/** Returns a line accessor with plain text on the server and during grammar loading. */
export function useHighlightedCode(value: Source, language: Source) {
  const cache = streamingLines()
  const loaded = createSignal<{ language: string; highlighter: CodeHighlighter } | null>(null)
  createEffect(() => subscribe(read(language), loaded))
  return () => {
    const current = loaded()
    const code = read(value).replace(/\r\n?/g, '\n').replace(/\n$/, '')
    return cache(code, current?.language === read(language) ? current.highlighter : null)
  }
}
