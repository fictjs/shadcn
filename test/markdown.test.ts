import { renderToString } from '@fictjs/ssr'
import { describe, expect, it } from 'vitest'

import { renderMarkdown, type MarkdownOptions } from '../packages/markdown/src'

function html(value: string, options?: MarkdownOptions) {
  return renderToString(() => renderMarkdown(value, options)).replace(/<!--[\s\S]*?-->/g, '')
}

describe('Markdown rendering', () => {
  it('opts into Typeset table overflow only when requested', () => {
    const table = 'Name | Status\n--- | ---\nBuild | Ready'
    expect(html(table)).toContain('data-slot="markdown-table"')
    const docs = html(table, { typeset: true })
    expect(docs).toContain('class="typeset-scroll"><table>')
    expect(docs).not.toContain('data-slot="markdown-table"')
  })

  it('renders GFM and resolves references and footnotes without injecting markup', () => {
    const result = html([
      '## Notes', '', '~~old~~ and **new**[^1]', '',
      '- [x] check', '- [ ] retry', '',
      'Name | Status', '--- | ---:', '[Build][ci] | Ready', '',
      '[ci]: https://example.org/build', '[^1]: Scheduled today',
    ].join('\n'), { identifierPrefix: 'test' })
    expect(result).toContain('<h2>Notes</h2>')
    expect(result).toContain('<del>old</del> and <strong>new</strong>')
    expect(result.match(/type="checkbox"/g)).toHaveLength(2)
    expect(result.match(/checked="/g)).toHaveLength(1)
    expect(result).toContain('<table><thead>')
    expect(result).toContain('<tbody><tr><td')
    expect(result).toContain('href="https://example.org/build"')
    expect(result).toContain('href="#test-fn-1"')
    expect(result).toContain('id="test-fn-1"><p>Scheduled today</p>')
  })

  it('renders raw HTML and untrusted destinations as inert text', () => {
    const result = html([
      '<script>alert(1)</script>', '',
      '[js](JaVaScRiPt:alert) [data](data:text/html,x) [entity](javascript&#58;alert)',
      '[credentials](https://name:pass@example.org) [ref][url] ![alt](data:image/svg+xml,x)', '',
      '[url]: file:///tmp/file',
    ].join('\n'))
    expect(result).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(result).not.toMatch(/<script|href=|src=/i)
    expect(result).toContain('credentials ref alt')
    expect(html('![kite](./kite.jpg)', { allowImages: false })).toBe('<p>kite</p>')
    expect(html('![kite](./kite.jpg)')).toContain('src="./kite.jpg"')
    expect(html('[home](/) [email](mailto:user@example.org)')).toContain('href="mailto:user@example.org"')
  })

  it('repairs partial inline markup only in the streaming mode', () => {
    expect(html('**hello')).toBe('<p>**hello</p>')
    expect(html('**hello', { mode: 'streaming' })).toBe('<p><strong>hello</strong></p>')
    expect(html('Draft [docs](htt', { mode: 'streaming' })).not.toContain('href=')
  })

  it.each([
    ['```js\n**abc', true],
    ['~~~js\n**abc', true],
    ['~~~~js\n**abc\n~~~', true],
    ['```js\n**abc\n````', false],
    ['> ~~~js\n> **abc\n> ~~~', false],
    ['    **abc', false],
  ] as const)('preserves code and detects open fences in %j', (value, incomplete) => {
    const result = html(value, { mode: 'streaming' })
    expect(result).toContain('>**abc')
    expect(result).not.toContain('**abc**')
    expect(result.includes('data-incomplete')).toBe(incomplete)
  })

  it('passes metadata and fence state to the code renderer', () => {
    const result = html('~~~ts filename\ncode', {
      components: { code: ({ code, incomplete, meta, language }) => [code, language, meta, incomplete].join('/') },
    })
    expect(result).toBe('code/ts/filename/true')
  })
})
