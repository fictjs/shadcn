import { describe, expect, it } from 'vitest'

import { buildPlot, type ChartKind } from '../packages/charts/src/layout'

const kinds: ChartKind[] = ['area', 'line', 'bar', 'pie', 'radar', 'radial']

describe('responsive chart geometry', () => {
  it.each(kinds)('handles empty, invalid and signed values in %s', type => {
    expect(buildPlot({ type, data: [] }).groups).toHaveLength(0)
    for (const values of [[0], [0, 0], [12], [5, -3, 2], [NaN, Infinity, 0]]) {
      const data = values.map((value, i) => ({ label: String(i), value }))
      const plot = buildPlot({ type, data, labels: true, stacked: 'expand', grid: 'circle' })
      const snapshot = JSON.stringify(plot, (key, value) => {
        if (key === 'row') return undefined
        if (typeof value === 'number') expect(Number.isFinite(value)).toBe(true)
        return value
      })
      expect(snapshot).not.toMatch(/NaN|Infinity|undefined/)
    }
  })

  it('positions category labels inside bars and pie sectors independently of values', () => {
    const data = [{ label: 'Alpha', value: 5 }, { label: 'Beta', value: 3 }]
    const bars = buildPlot({ type: 'bar', horizontal: true, axes: false, data, labels: true, insideLabels: true })
    const [category, value] = bars.groups[0].marks.filter(mark => mark.type === 'text')
    expect([category.text, value.text]).toEqual(['Alpha', '5'])
    expect(Number(category.attrs.x)).toBeLessThan(Number(value.attrs.x))
    const slices = buildPlot({ type: 'pie', data, labels: true, labelLines: true, insideLabels: true })
    expect(slices.groups[0].marks.filter(item => item.type === 'path')).toHaveLength(2)
    expect(slices.groups[0].marks.filter(item => item.type === 'text').map(item => item.text)).toEqual(['Alpha', '5'])
  })

  it('identifies series dots separately from transparent hover targets', () => {
    const data = [{ a: 10, b: 15 }, { a: 2, b: 3 }]
    const series = [{ key: 'a' }, { key: 'b' }]
    const square = buildPlot({ type: 'line', dots: 'square', data, series })
    expect(square.groups[0].marks.filter(mark => mark.dotSeries !== undefined).map(mark => mark.type)).toEqual(['rect', 'rect'])
    const radar = buildPlot({ type: 'radar', dots: true, data, series })
    expect(radar.groups[1].marks.filter(mark => mark.type === 'circle').map(mark => mark.dotSeries)).toEqual([undefined, 0, 1])
  })

  it('centers custom multiline radar labels and fills only the outside grid', () => {
    const plot = buildPlot({ type: 'radar', gridFill: true, labels: () => '186/80\nJanuary', data: [{ value: 186 }] })
    const labels = plot.groups[0].marks.filter(mark => mark.type === 'text')
    expect(labels.map(mark => mark.text)).toEqual(['186/80', 'January'])
    expect(Number(labels[1].attrs.y) - Number(labels[0].attrs.y)).toBe(13)
    expect(plot.background.filter(mark => mark.attrs['fill-opacity'])).toHaveLength(1)
  })

  it('places radar value ticks along the series scale independently of category labels', () => {
    const data = [{ label: 'one', value: 12 }, { label: 'two', value: 24 }]
    const options = { type: 'radar', data, innerRadius: 12, outerRadius: 84, gridLevels: 2 } as const
    const plot = buildPlot({ ...options, radiusAxisAngle: 90, axes: false })
    expect(plot.foreground.map(mark => mark.text)).toEqual(['0', '12', '24'])
    expect(plot.foreground.map(mark => mark.attrs.x)).toEqual([232, 268, 304])
    expect(plot.groups[0].marks.some(mark => mark.type === 'text')).toBe(false)
    expect(buildPlot(options).groups[0].marks.at(-1)?.text).toBe('one')
    expect(buildPlot({ ...options, radiusAxisAngle: NaN }).foreground).toEqual([])
  })

  it('keeps circular reference rings independent of the radial sweep and count', () => {
    const single = buildPlot({
      type: 'radial', grid: 'circle', startAngle: 180, endAngle: 80, data: [{ value: 30 }],
      innerRadius: 65, outerRadius: 95, gridFill: true, labels: true,
    })
    expect(single.background).toMatchObject([{ type: 'circle', attrs: { r: 80, 'stroke-width': 30 } }])
    expect(single.groups[0].marks.find(mark => mark.type === 'text')?.attrs.y).toBe(single.height / 2 + 84)
    const multiple = buildPlot({ type: 'radial', grid: 'circle', data: [{ value: 2 }, { value: 5 }] })
    expect(multiple.background.map(mark => mark.attrs['stroke-width'])).toEqual([1, 1])
  })

  it('draws both halves of full circles and retains holes in donut rings', () => {
    const plot = buildPlot({ type: 'pie', innerRadius: 45, data: [{ value: 3 }, { value: 0 }] })
    expect(plot.groups).toHaveLength(1)
    const arc = String(plot.groups[0].marks[0].attrs.d)
    expect(arc.match(/A/g)).toHaveLength(4)
    expect(arc).toContain('A45,45')
  })

  it('distinguishes the active bar and bounds custom polar grids', () => {
    const data = [{ value: 3 }, { value: 6 }, { value: 5 }]
    const bars = buildPlot({ type: 'bar', data, activeIndex: 1 })
    expect(bars.groups[0].marks[1].attrs.stroke).toBeUndefined()
    expect(bars.groups[1].marks[1].attrs.stroke).toBeTruthy()
    for (const [gridLevels, expected] of [[0, 1], [5, 5], [2000, 20], [NaN, 4]]) {
      expect(buildPlot({ type: 'radar', data, gridLevels, spokes: false }).background).toHaveLength(expected)
    }
  })

  it.each(['area', 'line', 'bar'] as const)('reverses the category coordinates without changing %s data', type => {
    const data = [{ label: 'Jan', value: 8 }, { label: 'Feb', value: 2 }, { label: 'Mar', value: 6 }]
    const normal = buildPlot({ type, data })
    const reversed = buildPlot({ type, data, reversed: true })
    expect(reversed.groups.map(group => group.x)).toEqual(normal.groups.map(group => group.x).reverse())
    expect(reversed.groups.map(group => group.y)).toEqual(normal.groups.map(group => group.y))
    for (const [index, group] of reversed.groups.entries()) {
      expect(group.datum.index).toBe(index)
      expect(group.datum.row).toBe(data[index])
      expect(group.marks.find(mark => mark.type === 'text')?.text).toBe(data[index].label)
    }
    if (type !== 'bar') expect(reversed.series[0].attrs.d).not.toBe(normal.series[0].attrs.d)
  })

  it.each([true, false])('formats category ticks without truncating the datum (horizontal %s)', horizontal => {
    const data = [{ label: 'January', value: 5 }, { label: 'February', value: 7 }]
    const plot = buildPlot({
      type: 'bar', data, horizontal, reversed: true, axes: horizontal ? 'y' : 'x',
      tickFormatter: (label, index) => (index + 1) + ' ' + label.slice(0, 3),
    })
    expect(plot.groups.map(group => group.marks.find(mark => mark.type === 'text')?.text)).toEqual(['1 Jan', '2 Feb'])
    expect(plot.groups.map(group => group.datum.label)).toEqual(['January', 'February'])
  })

  it.each([true, false])('spaces only the requested Cartesian axis (horizontal %s)', horizontal => {
    const data = [{ label: 'April', value: 3 }, { label: 'May', value: 6 }]
    const options = { type: 'bar' as const, horizontal, data, width: 240, height: 120, padding: 0, grid: false }
    const x = buildPlot({ ...options, axes: 'x' })
    const y = buildPlot({ ...options, axes: 'y' })
    const labels = (plot: typeof x) => [...plot.background, ...plot.groups.flatMap(group => group.marks)]
      .filter(mark => mark.type === 'text').map(mark => mark.text)
    expect(labels(horizontal ? y : x)).toEqual(['April', 'May'])
    expect(labels(horizontal ? x : y)).toEqual(['0', '1.5', '3', '4.5', '6'])
    expect(x.groups[0].marks[0].attrs.x).toBe(0)
    expect(y.groups[0].marks[0].attrs.x).toBeGreaterThan(0)
    const bottom = (plot: typeof x) => {
      const { y, height } = plot.groups[1].marks[0].attrs
      return Number(y) + Number(height)
    }
    expect(bottom(x)).toBeLessThan(120)
    expect(bottom(y)).toBe(120)
  })

  it('stacks positive and negative series on opposite sides of zero', () => {
    const plot = buildPlot({
      type: 'bar', stacked: true, axes: false, padding: 0, height: 100,
      series: [{ key: 'first' }, { key: 'second' }], data: [{ first: 3, second: -1 }],
    })
    const [, above, below] = plot.groups[0].marks
    expect(above.attrs).toMatchObject({ y: 0, height: 75 })
    expect(below.attrs).toMatchObject({ y: 75, height: 25 })
  })

  it('keeps the same height across percentage stacks with different totals', () => {
    const plot = buildPlot({
      type: 'bar', stacked: 'expand', axes: false, padding: 0, height: 200,
      series: [{ key: 'first' }, { key: 'second' }], data: [{ first: 1, second: 1 }, { first: 15, second: 5 }],
    })
    expect(plot.groups.map(group => group.marks.slice(1).map(mark => mark.attrs.height))).toEqual([[100, 100], [150, 50]])
  })
})
