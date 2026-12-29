/// <reference lib="dom" />
import { describe, expect, it, vi } from 'vitest'

import { moveItem, useSortable } from '../packages/primitives/src/sortable'

describe('keyed list sorting', () => {
  const items = ['a', 'b', 'c', 'd', 'e']
  const id = (key: string) => key

  it('moves rows on a filtered page without shifting hidden rows or changing the source array', () => {
    expect(moveItem(items, id, 'e', 'a', ['a', 'c', 'e'])).toEqual(['e', 'b', 'a', 'd', 'c'])
    expect(moveItem(items, id, 'b', 'e')).toEqual(['a', 'c', 'd', 'e', 'b'])
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('rejects ambiguous or stale keys', () => {
    expect(moveItem(items, id, 'a', 'e', ['a', 'e', 'e'])).toEqual(items)
    expect(moveItem(items, id, 'a', 'e', ['a', 'missing', 'e'])).toEqual(items)
    expect(moveItem(items, id, 'a', 'e', ['a', 'c'])).toEqual(items)
    expect(moveItem(['a', 'a', 'b'], id, 'a', 'b')).toEqual(['a', 'a', 'b'])
  })

  it('cancels when another action changes the rows before drop', () => {
    let current = items
    const onMove = vi.fn()
    const controller = useSortable({ ids: () => current, onMove })
    const handle = controller.handle('b')
    const press = (key: string) => handle.onKeyDown({ key, preventDefault() {} } as Parameters<typeof handle.onKeyDown>[0])
    press(' ')
    press('ArrowDown')
    current = items.slice(1)
    press(' ')
    expect(onMove).not.toHaveBeenCalled()
    expect(controller.active()).toBeNull()
    expect(controller.status()).toContain('cancelled')
  })
})
