import { createRoot } from 'fict'
import { createSignal } from 'fict/advanced'
import { describe, expect, it, vi } from 'vitest'

import { createKeySelection, type Selection } from '../packages/aria/src'

describe('key selection', () => {
  it('maintains one key in single mode without clearing a required choice', () => {
    const onSelectionChange = vi.fn()
    const root = createRoot(() => createKeySelection<number>({
      defaultSelectedKeys: [0, 1], disallowEmptySelection: true, disabledKeys: [2], onSelectionChange,
    }))
    try {
      const selection = root.value
      expect(selection.selectedKeys()).toEqual(new Set([0]))
      expect(selection.clear()).toBe(false)
      expect(selection.selectAll()).toBe(false)
      expect(selection.toggle(0)).toBe(false)
      expect(selection.toggle(2)).toBe(false)
      expect(selection.toggle(1)).toBe(true)
      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(new Set([1]))
    } finally { root.dispose() }
  })

  it('retains filtered keys, follows the current display order and skips disabled rows in both directions', () => {
    const order = createSignal(['z', 'y', 'x', 'w'])
    const disabled = createSignal(['x'])
    const root = createRoot(() => createKeySelection<string>({
      selectionMode: 'multiple', keys: order, disabledKeys: disabled,
    }))
    try {
      const selection = root.value
      selection.toggle('w')
      selection.toggle('y', true)
      expect(selection.selectedKeys()).toEqual(new Set(['y', 'w']))
      order(['x', 'z', 'w'])
      expect(selection.has('y')).toBe(true)
      order(['w', 'x', 'z', 'y'])
      selection.toggle('z', true)
      expect(selection.selectedKeys()).toEqual(new Set(['w', 'z']))
      disabled([])
      selection.toggle('y', true)
      expect(selection.selectedKeys()).toEqual(new Set(['w', 'x', 'z', 'y']))
      order(['x', 'y'])
      selection.toggle('x', true)
      expect(selection.selectedKeys()).toEqual(new Set(['w', 'z', 'y']))
    } finally { root.dispose() }
  })

  it('supports all, subsequent additions, exclusions and an empty collection', () => {
    const order = createSignal<number[]>([])
    const root = createRoot(() => createKeySelection<number>({
      selectionMode: 'multiple', keys: order, disabledKeys: [2],
    }))
    try {
      const selection = root.value
      expect(selection.selectAll()).toBe(false)
      order([1, 2, 3])
      expect(selection.selectAll()).toBe(true)
      expect(selection.selectedKeys()).toBe('all')
      order([1, 2, 3, 4])
      expect(selection.has(4)).toBe(true)
      expect(selection.has(2)).toBe(false)
      selection.toggle(1)
      expect(selection.selectedKeys()).toEqual(new Set([3, 4]))
      expect(selection.clear()).toBe(true)
      expect(selection.clear()).toBe(false)
    } finally { root.dispose() }
  })

  it('does not change controlled selection until the caller accepts the request', () => {
    const keys = createSignal<Selection<string>>(new Set(['a']))
    const change = vi.fn()
    const root = createRoot(() => createKeySelection<string>({ selectedKeys: keys, onSelectionChange: change }))
    try {
      const selection = root.value
      expect(selection.toggle('b')).toBe(true)
      expect(selection.has('b')).toBe(false)
      expect(change).toHaveBeenCalledExactlyOnceWith(new Set(['b']))
      keys(change.mock.calls[0][0])
      expect(selection.has('b')).toBe(true)
      expect(selection.toggle('b')).toBe(true)
      expect(change).toHaveBeenLastCalledWith(new Set())
    } finally { root.dispose() }
  })

  it('isolates initial state, snapshots and change notifications from external mutations', () => {
    const defaults = new Set(['a'])
    const root = createRoot(() => createKeySelection<string>({
      selectionMode: 'multiple',
      defaultSelectedKeys: defaults,
      onSelectionChange: keys => { if (keys !== 'all') keys.clear() },
    }))
    try {
      const selection = root.value
      defaults.clear()
      selection.toggle('b')
      const snapshot = selection.selectedKeys()
      if (snapshot !== 'all') snapshot.clear()
      expect(selection.selectedKeys()).toEqual(new Set(['a', 'b']))
    } finally { root.dispose() }
  })

  it('disables selection without erasing the uncontrolled state', () => {
    const mode = createSignal<'none' | 'multiple'>('none')
    const root = createRoot(() => createKeySelection<number>({
      get selectionMode() { return mode() },
      keys: [1, 2], defaultSelectedKeys: [1, 2],
    }))
    try {
      const selection = root.value
      expect(selection.toggle(1)).toBe(false)
      expect(selection.has(1)).toBe(false)
      mode('multiple')
      expect(selection.selectedKeys()).toEqual(new Set([1, 2]))
    } finally { root.dispose() }
  })
})
