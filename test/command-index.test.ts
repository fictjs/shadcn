import { createRoot } from 'fict'
import { createSignal } from 'fict/advanced'
import { describe, expect, it, vi } from 'vitest'

import { commandScore, createCommand, type CommandRecord } from '../packages/primitives/src/command'

function item(id: string, group = 'first', disabled = false): CommandRecord {
  return { id, group, value: () => id, label: () => id, keywords: () => [], disabled: () => disabled }
}

describe('command palette', () => {
  it('matches accents, words and abbreviations without fuzzy matches outranking prefixes', () => {
    expect(commandScore('Café', 'cafe')).toBe(1)
    expect(commandScore('Preferences', 'kbd', ['kbd'])).toBeGreaterThan(0)
    expect(commandScore('Open file', 'of')).toBeGreaterThan(0)
    expect(commandScore('Open file', 'of')).toBeLessThan(commandScore('Office', 'of'))
    expect(commandScore('Calendar', 'dog')).toBe(0)
  })

  it('does not synthesize matches by repeating a value as its label or keyword', () => {
    expect(commandScore('Calendar', 'calc', ['CALENDAR'])).toBe(0)
    expect(commandScore('Editor', 'new new', ['New', 'new'])).toBe(0)
    const root = createRoot(() => createCommand({}))
    const menu = root.value
    try {
      const calendar = item('Calendar')
      const calculator = item('Calculator')
      menu.register(calendar)
      menu.register(calculator)
      menu.setQuery('calc')
      expect(menu.visible(calendar)).toBe(false)
      expect(menu.visible(calculator)).toBe(true)
      expect(menu.activeId()).toBe(calculator.id)
      menu.setQuery('cal')
      expect(menu.visible(calendar)).toBe(true)
    } finally { root.dispose() }
  })

  it('skips disabled items and navigates across groups without re-filtering', () => {
    const filter = vi.fn(commandScore)
    const root = createRoot(() => createCommand({ loop: true, filter }))
    const menu = root.value
    try {
      menu.register(item('Alpha'))
      menu.register(item('About', 'first', true))
      menu.register(item('Archive'))
      const remove = menu.register(item('Access', 'second'))
      menu.setQuery('a')
      expect(menu.activeId()).toBe('Alpha')
      const count = filter.mock.calls.length
      menu.move(1)
      expect(menu.activeId()).toBe('Archive')
      menu.move('first')
      menu.move(1, true)
      expect(menu.activeId()).toBe('Access')
      menu.move(1)
      expect(menu.activeId()).toBe('Alpha')
      expect(filter).toHaveBeenCalledTimes(count)
      remove()
      expect(menu.hasGroup('second')).toBe(false)
      menu.setQuery('no match')
      expect(menu.hasMatches()).toBe(false)
      expect(menu.activeId()).toBeUndefined()
    } finally { root.dispose() }
  })

  it('supports controlled selection and external filtering', () => {
    const value = createSignal('two')
    const changed = vi.fn()
    const root = createRoot(() => createCommand({ value, shouldFilter: false, onValueChange: changed }))
    try {
      const menu = root.value
      menu.register(item('one'))
      menu.register(item('two'))
      menu.move('first')
      expect(changed).toHaveBeenCalledWith('one')
      expect(menu.activeId()).toBe('two')
      value('one')
      menu.setQuery('custom')
      expect(menu.activeId()).toBe('one')
      expect(menu.order('two')).toBe(1)
    } finally { root.dispose() }
  })
})
