import { describe, expect, it } from 'vitest'

import { cubicControls, naturalControlPoints } from '../packages/charts/src/curves'
import { buildPlot } from '../packages/charts/src/layout'

describe('chart interpolation', () => {
  it('keeps natural splines linear for zero or one segment', () => {
    expect(naturalControlPoints([])).toEqual([[], []])
    expect(naturalControlPoints([1])).toEqual([[], []])
    expect(naturalControlPoints([2, 8])).toEqual([[4], [6]])
    expect(naturalControlPoints([0, 2, 0])).toEqual([[1, 2], [2, 1]])
  })

  it('keeps control points inside each monotone segment on both orientations', () => {
    const data = [2, 8, 9, 9, -2, 0, 16, 5].map((y, i) => ({ x: i * i, y }))
    for (const points of [data, [...data].reverse()]) {
      const controls = cubicControls(points, 'monotone')
      expect(controls).toHaveLength(points.length - 1)
      for (const [i, pair] of controls.entries()) {
        const start = points[i].y
        const end = points[i + 1].y
        for (const { y } of pair) {
          expect(y).toBeGreaterThanOrEqual(Math.min(start, end))
          expect(y).toBeLessThanOrEqual(Math.max(start, end))
        }
      }
    }
  })

  it.each(['natural', 'monotone'] as const)('draws %s area edges in both directions', curve => {
    const data = [{ value: 2 }, { value: 5 }, { value: 10 }, { value: 1 }]
    for (const reversed of [false, true]) {
      const area = (count: number) => buildPlot({ type: 'area', curve, data: data.slice(0, count), reversed }).series[0].attrs.d
      expect(area(1)).not.toMatch(/NaN|undefined|C/)
      expect(area(2)).not.toMatch(/NaN|undefined|C/)
      expect(String(area(4)).match(/C/g)).toHaveLength(6)
      expect(area(4)).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
})
