import { describe, expect, it } from 'vitest'
import { fitPanels, panelLimits, panelPercent, resizePair } from '../packages/primitives/src/resizable'

describe('resizable panel geometry', () => {
  it('uses actual available space for pixel lengths and supports CSS percentage and font units', () => {
    expect(panelPercent('120px', 480, 0)).toBe(25)
    expect(panelPercent('8rem', 480, 0, 15)).toBe(25)
    expect(panelPercent('6em', 480, 0, 15, 20)).toBe(25)
    expect(panelPercent('50%', 0, 30)).toBe(50)
    expect(panelPercent('invalid', 500, 30)).toBe(30)
    expect(panelPercent(Number.NaN, 700, 40)).toBe(40)
    expect(panelLimits({ minSize: 40, maxSize: 10 }, 500)).toMatchObject({ min: 40, max: 40 })
  })
  it('redistributes unused space to unconstrained panels without resizing siblings during a drag', () => {
    const free = panelLimits({}, 500)
    const first = panelLimits({ minSize: 15, maxSize: 40 }, 500)
    const second = panelLimits({ minSize: 20, maxSize: 60 }, 500)
    expect(fitPanels([25, undefined, undefined], [first, second, free])).toEqual([25, 37.5, 37.5])
    expect(fitPanels([50, 20, 20], [first, second, free])).toEqual([40, 30, 30])
    expect(resizePair(55, 50, first, second)).toEqual([35, 20])
    expect(resizePair(55, -10, first, second)).toEqual([15, 40])
    expect(fitPanels([undefined, undefined], [first, first])).toEqual([50, 50])
  })
  it('collapses only when the opposite panel can grow enough', () => {
    const first = panelLimits({ minSize: 20, collapsible: true }, 500)
    expect(resizePair(100, 9, first, panelLimits({}, 500))).toEqual([0, 100])
    expect(resizePair(100, 9, first, panelLimits({ maxSize: 85 }, 500))).toEqual([20, 80])
    expect(resizePair(100, 95, panelLimits({}, 500), first)).toEqual([100, 0])
    expect(fitPanels([0, 100], [first, panelLimits({}, 500)])).toEqual([0, 100])
  })
})
