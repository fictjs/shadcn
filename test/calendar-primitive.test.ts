import { describe, expect, it } from 'vitest'

import {
  calendarSystem, dateKey, dayState, matchesDate, selectDay, toLocalDate,
} from '../packages/primitives/src/calendar'

const date = (key: string) => toLocalDate(key)!

describe('calendar date arithmetic', () => {
  it('uses local dates for ISO input, rejects overflow and never mutates the caller', () => {
    expect(dateKey(date('2024-02-29'))).toBe('2024-02-29')
    expect(toLocalDate('2025-02-29')).toBeUndefined()
    const afternoon = new Date(2026, 0, 1, 15)
    expect(toLocalDate(afternoon)?.getHours()).toBe(0)
    expect(afternoon.getHours()).toBe(15)
  })

  it('aligns the grid with local weeks, leap months and ISO week years', () => {
    const grid = calendarSystem('en-GB')
    expect(grid.start).toBe(1)
    expect(grid.days(date('2021-02-03'))).toHaveLength(28)
    expect(grid.days(date('2021-02-03'), true)).toHaveLength(42)
    expect(grid.days(date('2021-02-03'), 5)).toHaveLength(35)
    expect(grid.days(date('2021-02-03'), 6)).toHaveLength(42)
    expect(grid.days(date('2021-02-03'), Number.NaN)).toHaveLength(28)
    expect(grid.days(date('2021-02-03'), Infinity)).toHaveLength(42)
    expect(grid.days(date('2021-05-01'), 4)).toHaveLength(42)
    const iso = calendarSystem('en-US', 0, true)
    expect(iso.start).toBe(1)
    expect(iso.weekNumber(date('2021-01-01'))).toBe(53)
    expect(iso.weekNumber(date('2021-01-04'))).toBe(1)
    expect(iso.weekNumber(date('2018-12-31'))).toBe(1)
    expect(iso.weekNumber(date('2025-07-07'))).toBe(28)
  })

  it('classifies local weekends independently of the first column and calendar', () => {
    const friday = date('2024-03-22')
    const sunday = date('2024-03-24')
    const persian = calendarSystem('fa-IR-u-ca-persian', 0, true)
    const us = calendarSystem('en-US', 6)
    expect(persian.isWeekend(friday)).toBe(true)
    expect(persian.isWeekend(sunday)).toBe(false)
    expect(us.isWeekend(friday)).toBe(false)
    expect(us.isWeekend(sunday)).toBe(true)
  })

  it('uses Persian months for the grid, keyboard and dropdowns together', () => {
    const system = calendarSystem('fa-IR-u-ca-persian')
    const newYear = date('2024-03-20')
    expect(system.calendarDate(newYear)).toMatchObject({ year: 1403, month: 1, day: 1 })
    expect(dateKey(system.month(newYear, 1))).toBe('2024-04-20')
    expect(dateKey(system.move(newYear, 'PageDown')!)).toBe('2024-04-20')
    expect(system.monthsInYear(newYear)[0]).toEqual(newYear)
    expect(system.days(newYear).map(dateKey)).toContain('2024-04-19')
  })

  it('mirrors horizontal keys and clamps the end of a short month', () => {
    const grid = calendarSystem('en-US')
    const end = date('2024-01-31')
    expect(grid.move(end, 'ArrowLeft', true)).toEqual(date('2024-02-01'))
    expect(grid.move(end, 'Home')).toEqual(date('2024-01-28'))
    expect(grid.move(end, 'End')).toEqual(date('2024-02-03'))
    expect(grid.move(end, 'PageDown')).toEqual(date('2024-02-29'))
    expect(grid.move(end, 'PageUp', false, true)).toEqual(date('2023-01-31'))
  })
})

describe('calendar selection rules', () => {
  const a = date('2024-03-09')
  const b = date('2024-03-10')
  const c = date('2024-03-11')

  it('supports dates, week days, ranges, exclusive bounds and custom predicates', () => {
    expect(matchesDate(a, [b, { dayOfWeek: [6] }])).toBe(true)
    expect(matchesDate(b, { before: c, after: a })).toBe(true)
    expect(matchesDate(a, { before: c, after: a })).toBe(false)
    expect(matchesDate(b, { before: a, after: c })).toBe(false)
    expect(matchesDate(c, [{ from: a, to: c }])).toBe(true)
    expect(matchesDate(b, day => day.getDay() === 0)).toBe(true)
  })

  it('enforces limits, required selections and disabled days without mutating arrays', () => {
    const initial = [a, b]
    expect(selectDay(a, a, {})).toBeUndefined()
    expect(selectDay(a, a, { required: true })).toBe(a)
    expect(selectDay(initial, c, { mode: 'multiple', max: 2 })).toBe(initial)
    expect(selectDay(initial, c, { mode: 'multiple', disabled: [c] })).toBe(initial)
    expect(selectDay(initial, a, { mode: 'multiple', min: 2 })).toBe(initial)
    expect(selectDay(initial, a, { mode: 'multiple' })).toEqual([b])
    expect(selectDay(initial, a, { selectionMode: 'multiple' })).toEqual([b])
    expect(selectDay(initial, c, { selectionMode: 'multiple', max: 2 })).toBe(initial)
    expect(selectDay(initial, a, { mode: 'single', selectionMode: 'multiple' })).toEqual(a)
    expect(initial).toEqual([a, b])
  })

  it('keeps booked dates unselectable and avoids crossing them in either direction', () => {
    const isDateUnavailable = (day: Date) => day.getDate() === 10
    const rules = { isDateUnavailable, mode: 'range' as const }
    expect(selectDay(a, b, { isDateUnavailable })).toBe(a)
    expect(selectDay([a], b, { isDateUnavailable, selectionMode: 'multiple' })).toEqual([a])
    expect(selectDay({ from: a }, c, rules)).toEqual({ from: c, to: undefined })
    expect(selectDay({ from: c }, a, rules)).toEqual({ from: a, to: undefined })
    expect(selectDay({ from: b }, a, rules)).toEqual({ from: a, to: undefined })
    expect(selectDay({ from: a }, c, { ...rules, allowsNonContiguousRanges: true })).toEqual({ from: a, to: c })
  })

  it('sorts range endpoints across DST, measures nights and excludes unavailable days', () => {
    const mode = 'range'
    expect(selectDay({ from: c }, a, { mode, min: 2, max: 2 })).toEqual({ from: a, to: c })
    expect(dayState(b, { from: a, to: c }).rangeMiddle).toBe(true)
    expect(selectDay({ from: a }, c, { mode, max: 1 })).toEqual({ from: c, to: undefined })
    expect(selectDay({ from: a }, c, { mode, excludeDisabled: true, disabled: b })).toEqual({ from: c, to: undefined })
  })
})
