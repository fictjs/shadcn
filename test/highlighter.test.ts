import { describe, expect, it } from 'vitest'
import { highlightCode, loadHighlighter } from '../templates/highlighter'

describe('installed syntax highlighter', () => {
  it('keeps unsupported languages as plain text and limits the loader to own keys', async () => {
    for (const name of ['', 'not-a-grammar', 'constructor', '__proto__']) {
      expect(await highlightCode('<img src=x>', name)).toBeNull()
    }
  })

  it('shares a single lazy grammar across aliases and continues multiline tokens', async () => {
    const [js, alias] = await Promise.all([loadHighlighter('javascript'), loadHighlighter(' JS ')])
    expect(js).toBe(alias)
    const first = js!.highlight('/* comment')
    expect(first.state).toBeDefined()
    const rest = js!.highlight('const value = 1 */', first.state)
    const whole = js!.highlight('/* comment\nconst value = 1 */')
    expect(rest.lines[0]).toEqual(whole.lines[1])
    expect(rest.lines[0]).not.toEqual(js!.highlight('const value = 1 */').lines[0])
  })

  it('preserves plain and empty lines and can render ANSI independently', async () => {
    expect(await highlightCode('one\n\nthree', 'sh')).toHaveLength(3)
    expect(await highlightCode('\u001b[31mwarn\nOK', 'ansi')).toHaveLength(2)
  })
})
