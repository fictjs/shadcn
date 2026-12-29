import { describe, expect, it } from 'vitest'
import { drawerSize, resolveDrawerDrag, type DrawerDrag } from '../packages/primitives/src/drawer'

const viewport = { width: 600, height: 800, rem: 16 }
const drag: DrawerDrag = { points: ['10rem', 0.5, 1], current: 0.5, size: 400, viewport, side: 'bottom' }

describe('drawer snap geometry', () => {
  it('resolves snap points against the correct axis and viewport', () => {
    expect(drawerSize('10rem', 'bottom', viewport)).toBe(160)
    expect(drawerSize('25%', 'right', viewport)).toBe(150)
    expect(drawerSize(0.5, 'left', viewport)).toBe(300)
    expect(drawerSize('30dvh', 'top', viewport)).toBe(240)
    expect(drawerSize('800px', 'left', viewport)).toBe(600)
    expect(drawerSize('invalid', 'bottom', viewport)).toBe(0)
  })
  it('settles at the nearest stop and supports a quick swipe or sequential snapping', () => {
    expect(resolveDrawerDrag(drag, -10, 5)).toBe(0.5)
    expect(resolveDrawerDrag(drag, -270, 1000)).toBe(1)
    expect(resolveDrawerDrag(drag, 130, 500)).toBe('10rem')
    expect(resolveDrawerDrag(drag, -40, 36)).toBe(1)
    expect(resolveDrawerDrag({ ...drag, current: 1, sequential: true }, 700, 2000)).toBe(0.5)
    expect(resolveDrawerDrag({ ...drag, current: 1 }, 700, 2000)).toBe('10rem')
  })
  it('respects dismissal thresholds, direction and locked panels', () => {
    const small = { ...drag, current: '10rem', size: 160 }
    expect(resolveDrawerDrag(small, 45, 300)).toBeNull()
    expect(resolveDrawerDrag({ ...small, dismissible: false }, 500, 300)).toBe('10rem')
    const free = { ...drag, current: undefined, points: [] }
    expect(resolveDrawerDrag(free, -90, 15)).toBeUndefined()
    expect(resolveDrawerDrag(free, 90, 500)).toBeUndefined()
    expect(resolveDrawerDrag(free, 110, 500)).toBeNull()
  })
})
