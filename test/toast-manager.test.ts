import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createToaster, createToastManager } from '../packages/primitives/src/toast'

describe('toast queue', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('isolates managers, supports explicit ids and publishes immutable snapshots', () => {
    const queue = createToastManager({ duration: 400 })
    const other = createToaster()
    const changed = vi.fn()
    const detach = queue.subscribe(changed)
    const id = queue.add({ id: 'upload', title: 'Queued' })
    const initial = queue.toasts()
    queue.success('Sent', { id })
    expect(queue.toasts()).toHaveLength(1)
    expect(queue.find(id)).toMatchObject({ type: 'success', title: 'Sent' })
    expect(initial[0].title).toBe('Queued')
    expect(other.toasts()).toEqual([])
    detach()
    queue.close(id)
    expect(changed).toHaveBeenCalledTimes(2)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('pauses the remaining duration across overlapping pointer and keyboard focus', () => {
    const queue = createToastManager()
    const closed = vi.fn()
    const id = queue.message('Ready', { timeout: 500, onAutoClose: closed })
    vi.advanceTimersByTime(200)
    queue.pause(id, 'focus')
    queue.pause(id, 'hover')
    queue.resume(id, 'focus')
    vi.advanceTimersByTime(2000)
    queue.resume(id, 'hover')
    vi.advanceTimersByTime(299)
    expect(queue.find(id)).toBeDefined()
    vi.advanceTimersByTime(1)
    expect(queue.find(id)).toBeUndefined()
    expect(closed).toHaveBeenCalledTimes(1)
  })

  it('handles promise success, rejection and synchronous errors, then releases timers', async () => {
    const queue = createToaster()
    const success = queue.promise(Promise.resolve(42), { loading: 'Working', success: count => count + ' sent' })
    const failure = queue.promise(() => Promise.reject(new Error('Failed')), {
      loading: 'Reading', error: reason => reason instanceof Error ? reason.message : 'Unknown',
    })
    const thrown = queue.promise(() => { throw new Error('invalid') }, { loading: 'Check', error: 'Rejected' })
    expect(queue.toasts().every(item => item.type === 'loading')).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    await vi.advanceTimersByTimeAsync(0)
    expect(queue.find(success)).toMatchObject({ type: 'success', title: '42 sent' })
    expect(queue.find(failure)).toMatchObject({ type: 'error', priority: 'assertive', title: 'Failed' })
    expect(queue.find(thrown)?.title).toBe('Rejected')
    queue.dispose()
    expect(vi.getTimerCount()).toBe(0)
    queue.add({ title: 'Too late' })
    expect(queue.toasts()).toHaveLength(0)
  })

  it('never revives a dismissed or replaced promise, even after reusing its id', async () => {
    const queue = createToastManager()
    const loading = { loading: 'Saving', success: 'Saved' }
    const id = queue.promise(Promise.resolve(), loading)
    const removed = queue.promise(Promise.resolve(), loading)
    queue.dismiss(id)
    queue.dismiss(removed)
    queue.warning('Replaced', { id })
    await vi.advanceTimersByTimeAsync(0)
    expect(queue.find(removed)).toBeUndefined()
    expect(queue.toasts().map(item => item.title)).toEqual(['Replaced'])
    expect(queue.update(removed, 'Unknown')).toBe(false)
    queue.dismiss()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('allows a dismissal to be cancelled and ignores user dismissal for a locked item', () => {
    const queue = createToastManager({ limit: 2, duration: 0 })
    queue('First')
    const second = queue.add({ title: 'Draft', onDismiss: event => { if (event.reason === 'swipe') event.cancel() } })
    const locked = queue('Uploading', { dismissible: false })
    expect(queue.toasts().map(item => item.title)).toEqual(['Draft', 'Uploading'])
    expect(queue.close(second, 'swipe')).toBe(false)
    expect(queue.close(locked, 'escape-key')).toBe(false)
    expect(queue.close(locked)).toBe(true)
    expect(queue.close(second, 'close-press')).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('never retains notifications or starts timers on an inactive target', () => {
    const queue = createToastManager({ enabled: () => false })
    queue.info('Transient')
    expect(queue.toasts()).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
  })
})
