import {
  CalendarDate, createCalendar, getDayOfWeek, GregorianCalendar, isWeekend, startOfMonth, toCalendar, type CalendarIdentifier,
} from '@internationalized/date'

export type DateLike = Date | string | null | undefined
export type CalendarDateRange = { from?: Date; to?: Date }
export type CalendarSelection = Date | CalendarDateRange | Date[] | undefined
export type CalendarMode = 'single' | 'range' | 'multiple'
export type DateMatcher = Date | boolean | ((date: Date) => boolean) | { dayOfWeek: readonly number[] }
  | { before: Date; after?: Date } | { after: Date; before?: Date } | { from: Date; to?: Date }
export type DateMatchers = DateMatcher | readonly DateMatcher[]

export interface SelectionRules {
  mode?: CalendarMode
  selectionMode?: 'single' | 'multiple'
  min?: number
  max?: number
  required?: boolean
  resetOnSelect?: boolean
  excludeDisabled?: boolean
  disabled?: DateMatchers
  isDateUnavailable?: (date: Date) => boolean
  allowsNonContiguousRanges?: boolean
}

export function toLocalDate(value: DateLike) {
  if (value == null) return undefined
  const iso = typeof value === 'string' && /^(\d{4})-(\d\d)-(\d\d)$/.exec(value)
  const date = iso ? localDate(+iso[1], +iso[2] - 1, +iso[3]) : new Date(value)
  if (!Number.isFinite(date.getTime())) return undefined
  if (iso && dateKey(date) !== value) return undefined
  date.setHours(0, 0, 0, 0)
  return date
}

function localDate(year: number, month: number, day: number) {
  const date = new Date(0)
  date.setFullYear(year, month, day)
  date.setHours(0, 0, 0, 0)
  return date
}

export function dateKey(date: Date) {
  return String(date.getFullYear()).padStart(4, '0') + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}

export function addDays(date: Date, offset: number) {
  return localDate(date.getFullYear(), date.getMonth(), date.getDate() + offset)
}

// A local calendar day is not necessarily 86,400,000 ms long.
function ordinal(date: Date) {
  const copy = new Date(0)
  copy.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate())
  return copy.getTime() / 86_400_000
}

export function sameDay(left: Date | undefined, right: Date) {
  return !!left && ordinal(left) === ordinal(right)
}

export function matchesDate(day: Date, matcher?: DateMatchers): boolean {
  if (!matcher) return false
  if (matcher === true) return true
  if (typeof matcher === 'function') return matcher(new Date(day))
  if (matcher instanceof Date) return sameDay(matcher, day)
  if ('dayOfWeek' in matcher) return matcher.dayOfWeek.includes(day.getDay())
  const value = ordinal(day)
  if ('from' in matcher) return value >= ordinal(matcher.from) && (!matcher.to || value <= ordinal(matcher.to))
  if ('before' in matcher || 'after' in matcher) {
    const before = matcher.before ? ordinal(matcher.before) : Infinity
    const after = matcher.after ? ordinal(matcher.after) : -Infinity
    return before > after ? value < before && value > after : value < before || value > after
  }
  return matcher.some(rule => matchesDate(day, rule))
}

export function asSelection(input: DateLike | CalendarDateRange | readonly Date[]): CalendarSelection {
  if (!input || typeof input === 'string' || input instanceof Date) return toLocalDate(input)
  if (Array.isArray(input)) return input.map(toLocalDate).filter((day): day is Date => !!day)
  const range = input as CalendarDateRange
  return { from: toLocalDate(range.from), to: toLocalDate(range.to) }
}

export function firstSelected(selection: CalendarSelection) {
  return Array.isArray(selection) ? selection[0] : selection instanceof Date ? selection : selection?.from
}

export function dayState(day: Date, selection: CalendarSelection) {
  const range = selection && !(selection instanceof Date) && !Array.isArray(selection) ? selection : undefined
  const rangeStart = sameDay(range?.from, day)
  const rangeEnd = sameDay(range?.to, day)
  const rangeMiddle = !!range?.from && !!range.to && ordinal(day) > ordinal(range.from) && ordinal(day) < ordinal(range.to)
  const selected = Array.isArray(selection) ? selection.some(item => sameDay(item, day))
    : selection instanceof Date ? sameDay(selection, day) : rangeStart || rangeMiddle || rangeEnd
  return { selected, rangeStart, rangeEnd, rangeMiddle }
}

/** Returns the original reference if a rule rejects the action. */
export function selectDay(current: CalendarSelection, day: Date, options: SelectionRules): CalendarSelection {
  const next = toLocalDate(day)
  if (!next || matchesDate(next, options.disabled) || options.isDateUnavailable?.(next)) return current
  const min = Math.max(options.min ?? 0, 0)
  const max = options.max && options.max > 0 ? options.max : Infinity

  if ((options.mode ?? options.selectionMode) === 'multiple') {
    const dates = Array.isArray(current) ? current : []
    if (dates.some(date => sameDay(date, next))) {
      if (dates.length <= min || (dates.length === 1 && options.required)) return current
      return dates.filter(date => !sameDay(date, next))
    }
    if (dates.length >= max) return current
    return [...dates, next]
  }

  if (options.mode === 'range') {
    const range = current && !Array.isArray(current) && !(current instanceof Date) ? current : undefined
    const restart = { from: next, to: undefined }
    if (!range?.from || (range.to && options.resetOnSelect !== false)) return restart
    const [from, to] = ordinal(next) < ordinal(range.from) ? [next, range.from] : [range.from, next]
    const length = ordinal(to) - ordinal(from)
    if (length > max || length < min) return restart
    const blocked = options.excludeDisabled ? options.disabled : undefined
    const unavailable = options.allowsNonContiguousRanges ? undefined : options.isDateUnavailable
    if (blocked || unavailable) {
      // Validate the old endpoint as well. Availability can change while
      // a range is in progress, including when the user selects backwards.
      for (let i = 0; i <= length; i++) {
        const date = addDays(from, i)
        if (sameDay(next, date)) continue
        if (matchesDate(date, blocked) || unavailable?.(date)) return restart
      }
    }
    return { from, to }
  }

  if (current instanceof Date && sameDay(current, next)) return options.required ? current : undefined
  return next
}

const gregorian = new GregorianCalendar()

export function calendarSystem(locale = 'en-US', weekStartsOn?: number, iso = false) {
  const id = new Intl.DateTimeFormat(locale).resolvedOptions().calendar
  const calendar = createCalendar(id as CalendarIdentifier)
  const calendarDate = (day: Date) => toCalendar(new CalendarDate(day.getFullYear(), day.getMonth() + 1, day.getDate()), calendar)
  const local = (day: CalendarDate) => {
    const converted = toCalendar(day, gregorian)
    return localDate(converted.year, converted.month - 1, converted.day)
  }
  const start = iso ? 1 : weekStartsOn == null
    ? (7 - getDayOfWeek(new CalendarDate(2023, 1, 1), locale)) % 7
    : Math.max(0, Math.min(6, Math.trunc(weekStartsOn) || 0))
  const offset = (day: Date) => (day.getDay() - start + 7) % 7
  const month = (day: Date, count = 0) => local(startOfMonth(calendarDate(day)).add({ months: count }))
  const shift = (day: Date, months: number, years = 0) => local(calendarDate(day).add({ months, years }))
  const firstWeek = (year: number) => {
    const date = localDate(year, 0, iso ? 4 : 1)
    return ordinal(date) - offset(date)
  }
  const weekNumber = (day: Date) => {
    const value = ordinal(day)
    const year = day.getFullYear()
    if (value >= firstWeek(year + 1)) return 1
    const beginning = value < firstWeek(year) ? firstWeek(year - 1) : firstWeek(year)
    return Math.floor((value - beginning) / 7) + 1
  }

  function days(day: Date, fixed: boolean | number = false) {
    const date = startOfMonth(calendarDate(day))
    const first = local(date)
    const padding = offset(first)
    const natural = Math.ceil((padding + calendar.getDaysInMonth(date)) / 7)
    const minimum = typeof fixed === 'number' ? Math.min(6, Math.trunc(fixed) || 0) : fixed ? 6 : 0
    const length = Math.max(natural, minimum) * 7
    return Array.from({ length }, (_, i) => addDays(first, i - padding))
  }

  function move(date: Date, key: string, rtl = false, shiftKey = false) {
    switch (key) {
      case 'ArrowLeft': return addDays(date, rtl ? 1 : -1)
      case 'ArrowRight': return addDays(date, rtl ? -1 : 1)
      case 'ArrowUp': return addDays(date, -7)
      case 'ArrowDown': return addDays(date, 7)
      case 'Home': return addDays(date, -offset(date))
      case 'End': return addDays(date, 6 - offset(date))
      case 'PageUp': return shiftKey ? shift(date, 0, -1) : shift(date, -1)
      case 'PageDown': return shiftKey ? shift(date, 0, 1) : shift(date, 1)
      default: return undefined
    }
  }

  function monthsInYear(day: Date) {
    const current = startOfMonth(calendarDate(day))
    return Array.from({ length: calendar.getMonthsInYear(current) }, (_, index) => local(current.set({ month: index + 1 })))
  }

  return {
    start, month, days, shift, move, weekNumber, monthsInYear, calendarDate,
    isWeekend: (day: Date) => isWeekend(calendarDate(day), locale),
  }
}
