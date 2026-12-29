import { describe, expect, it, vi } from 'vitest'
import { createCarouselController } from '../packages/primitives/src/carousel'

describe('one-based carousel controller', () => {
  it('attaches, clamps and loops, then stops notifying a removed subscriber', () => {
    const api = createCarouselController()
    const listener = vi.fn()
    const stop = api.subscribe(listener)
    expect(api.getPageCount()).toBeNull()
    expect(api.setPage(2)).toBe(false)
    let page = 1
    let playing = false
    const detach = api.attach({
      state: () => ({ page, count: 3, progress: (page - 1) / 2, playing, canNext: true, canPrevious: true }),
      select(next) { page = next; api.publish(); return true },
      setPlaying(next) { playing = next; api.publish(); return true },
    })
    expect(api.setPage(1.5)).toBe(false)
    expect(api.setPage(99)).toBe(true)
    expect(api.getPage()).toBe(3)
    expect(api.getProgress()).toBe(1)
    expect(api.next()).toBe(true)
    expect(api.getPage()).toBe(1)
    expect(api.previous()).toBe(true)
    expect(api.getPage()).toBe(3)
    expect(api.play()).toBe(true)
    expect(api.play()).toBe(false)
    expect(api.pause()).toBe(true)
    expect(listener).toHaveBeenCalledTimes(6)
    stop()
    detach()
    expect(listener).toHaveBeenCalledTimes(6)
    expect(api.canPrevious()).toBe(false)
    expect(api.getPageCount()).toBeNull()
  })
})
