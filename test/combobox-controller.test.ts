import { createRoot } from 'fict'
import { createSignal } from 'fict/advanced'
import { describe, expect, it, vi } from 'vitest'

import { createCombobox } from '../packages/primitives/src/combobox'

describe('headless combobox', () => {
  it('skips disabled entries, filters by labels and reconciles removed active items', () => {
    const root = createRoot(() => createCombobox<string>({ autoHighlight: true, multiple: true }))
    try {
      const model = root.value
      const unregister = ['Kiwi', 'Lime', 'Orange'].map((value, index) => model.register({
        value: () => value, text: () => value, disabled: () => index === 0, id: String(index),
      }))
      model.setOpen(true)
      expect(model.activeId()).toBe('1')
      model.move(-1)
      expect(model.activeId()).toBe('2')
      unregister[2]()
      expect(model.activeId()).toBe('1')
      model.setQuery('ki')
      expect(model.hasMatches()).toBe(true)
      expect(model.activeId()).toBeUndefined()
      model.setQuery('absent')
      expect(model.hasMatches()).toBe(false)
    } finally {
      root.dispose()
    }
  })

  it('compares objects by serialized value and resets multi-selection', () => {
    const root = createRoot(() => createCombobox<{ id: number; label: string }>({
      defaultValue: [{ id: 1, label: 'One' }], multiple: true,
    }))
    try {
      const model = root.value
      model.selectValue({ id: 2, label: 'Two' })
      model.selectValue({ id: 1, label: 'Renamed' })
      expect(model.values().map(model.key)).toEqual(['2'])
      model.reset()
      expect(model.values().map(model.label)).toEqual(['One'])
    } finally {
      root.dispose()
    }
  })

  it('keeps controlled state owned by the caller even if changes are rejected', () => {
    const value = createSignal('Ada')
    const onValueChange = vi.fn()
    const root = createRoot(() => createCombobox<string>({ value, onValueChange }))
    try {
      const model = root.value
      model.selectValue('Lin')
      expect(onValueChange).toHaveBeenCalledWith('Lin')
      expect(model.inputValue()).toBe('Ada')
      value('Lin')
      expect(model.inputValue()).toBe('Lin')
      model.setQuery('')
      expect(model.inputValue()).toBe('')
      model.setOpen(false)
      expect(model.inputValue()).toBe('Lin')
    } finally {
      root.dispose()
    }
  })
})
