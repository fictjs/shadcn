import { createContext, createEffect, createMemo, mergeProps, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction } from '@fictjs/radix-ui'
import {
  addDays, asSelection, calendarSystem, dateKey, dayState, firstSelected, matchesDate, sameDay,
  selectDay, toLocalDate, type CalendarDateRange, type CalendarSelection, type DateLike,
  type DateMatcher, type DateMatchers, type SelectionRules,
} from '@fictjs/shadcn-primitives/calendar'

import { buttonVariants, type ButtonProps as CalendarButtonProps } from '@/components/ui/button'
import { CalendarChevronDownIcon, CalendarChevronLeftIcon, CalendarChevronRightIcon } from '@/lib/component-icons'
import { useLocale } from '@/components/ui/direction'
import { cn } from '@/lib/cn'

export type { CalendarDateRange, CalendarSelection, DateMatcher }
type MaybeAccessor<T> = T | (() => T)
type GenericProps = JSX.IntrinsicElements['div']
type ButtonProps = JSX.IntrinsicElements['button']
type Caption = 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years'
type CalendarSlot = 'root' | 'months' | 'month' | 'month_caption' | 'caption_label' | 'dropdown' | 'button_previous'
  | 'button_next' | 'month_grid' | 'weekdays' | 'weekday' | 'week' | 'week_number' | 'day' | 'day_button'
  | 'range_start' | 'range_middle' | 'range_end' | 'today' | 'outside' | 'disabled' | 'selected' | 'hidden'

export type CalendarDayModifiers = ReturnType<typeof dayState> & {
  [name: string]: boolean | undefined
  outside: boolean
  disabled: boolean
  unavailable: boolean
  today: boolean
  focused: boolean
  range_start: boolean
  range_middle: boolean
  range_end: boolean
}

export type CalendarCellRenderProps = {
  date: Date
  defaultChildren: FictNode
  formattedDate: string
  isOutsideMonth: boolean
  isOutsideVisibleRange: boolean
  isDisabled: boolean
  isUnavailable: boolean
  isReadOnly: boolean
  isToday: boolean
  readonly isWeekend: boolean
  isSelected: boolean
  isSelectionStart: boolean
  isSelectionEnd: boolean
}

export type CalendarDayProps = Omit<ButtonProps, 'day' | 'onSelect'> & {
  day: Date | { date: Date; outside?: boolean }
  modifiers?: Partial<CalendarDayModifiers>
  locale?: string
}

type CommonProps = Omit<GenericProps, 'onSelect' | 'defaultValue' | 'onChange' | 'autoFocus' | 'value'> &
  Omit<SelectionRules, 'mode' | 'selectionMode'> & {
    buttonVariant?: CalendarButtonProps['variant']
    weeksInMonth?: number
    headerFormat?: Intl.DateTimeFormatOptions
    weekdayFormat?: 'narrow' | 'short' | 'long'
    month?: MaybeAccessor<DateLike>
    defaultMonth?: DateLike
    focusedValue?: MaybeAccessor<DateLike>
    defaultFocusedValue?: DateLike
    onFocusChange?: (date: Date) => void
    onMonthChange?: (month: Date) => void
    locale?: MaybeAccessor<string>
    weekStartsOn?: MaybeAccessor<number>
    showOutsideDays?: MaybeAccessor<boolean>
    numberOfMonths?: number
    captionLayout?: Caption
    showWeekNumber?: boolean
    ISOWeek?: boolean
    fixedWeeks?: boolean
    fromYear?: number
    toYear?: number
    startMonth?: DateLike
    endMonth?: DateLike
    minValue?: DateLike
    maxValue?: DateLike
    today?: DateLike
    hidden?: DateMatchers
    readOnly?: boolean
    disableNavigation?: boolean
    hideNavigation?: boolean
    pagedNavigation?: boolean
    autoFocus?: boolean
    initialFocus?: boolean
    footer?: FictNode
    renderCell?: (cell: CalendarCellRenderProps) => FictNode
    dayContent?: (date: Date, modifiers: CalendarDayModifiers) => FictNode
    components?: { DayButton?: (props: CalendarDayProps) => FictNode }
    classNames?: Partial<Record<CalendarSlot, string>>
    modifiers?: Record<string, DateMatchers>
    modifiersClassNames?: Record<string, string>
    modifiersStyles?: Record<string, Record<string, string | number>>
    formatters?: {
      formatDay?: (day: Date) => string
      formatCaption?: (day: Date) => string
      formatMonthDropdown?: (day: Date) => string
      formatYearDropdown?: (day: Date) => string
      formatWeekdayName?: (day: Date) => string
    }
  }

type SelectionProps<T, Input = T | undefined, Change = T | null> = {
  selected?: MaybeAccessor<Input>
  defaultSelected?: Input
  onSelect?: (value: T | undefined, day: Date, modifiers: CalendarDayModifiers, event: MouseEvent) => void
  value?: MaybeAccessor<Input>
  defaultValue?: Input
  onValueChange?: (value: T | null) => void
  onChange?: (value: Change) => void
}
export type RangeCalendarProps = CommonProps & SelectionProps<CalendarDateRange, CalendarDateRange | undefined | null, CalendarDateRange>
type MultipleCalendarProps = CommonProps & SelectionProps<Date[], readonly Date[] | undefined, Date[]> & (
  | { mode: 'multiple'; selectionMode?: 'multiple' }
  | { mode?: 'multiple'; selectionMode: 'multiple' }
)
export type CalendarProps = (CommonProps & { mode?: 'single'; selectionMode?: 'single' } & SelectionProps<Date, DateLike>)
  | (RangeCalendarProps & { mode: 'range'; selectionMode?: never })
  | MultipleCalendarProps

type CalendarGridProps = GenericProps & {
  showOutsideDays?: MaybeAccessor<boolean>
  onDaySelect?: (day: Date, event: MouseEvent) => void
  monthOffset?: number
}

function read<T>(value: MaybeAccessor<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function createCalendarScope(props: CalendarProps, inherited: ReturnType<typeof useLocale>) {
  const locale = () => read(props.locale) ?? inherited.locale
  const count = () => Math.max(1, Math.min(12, Math.trunc(props.numberOfMonths ?? 1) || 1))
  const today = () => toLocalDate(props.today) ?? toLocalDate(new Date())!
  const internalSelection = createSignal<CalendarSelection>(asSelection(props.defaultSelected ?? props.defaultValue))
  const selection = () => {
    if ('selected' in props) return asSelection(read(props.selected))
    if ('value' in props) return asSelection(read(props.value))
    return internalSelection()
  }
  const controlledDay = () => toLocalDate(read(props.focusedValue))
  const initialDay = controlledDay() ?? toLocalDate(props.defaultFocusedValue) ?? firstSelected(selection()) ?? today()
  const internalMonth = createSignal(toLocalDate(props.defaultMonth) ?? initialDay)
  let localDay = initialDay
  const focused = () => controlledDay() ?? localDay
  function requestFocus(day: Date) {
    if (sameDay(focused(), day)) return true
    if (!controlledDay()) localDay = day
    props.onFocusChange?.(day)
    return sameDay(focused(), day)
  }
  const system = createMemo(() => calendarSystem(locale(), read(props.weekStartsOn), props.ISOWeek))
  const firstMonth = () => toLocalDate(props.startMonth) ?? (props.fromYear ? new Date(props.fromYear, 0, 1) : undefined)
  const lastMonth = () => toLocalDate(props.endMonth) ?? (props.toYear ? new Date(props.toYear, 11, 1) : undefined)
  function clamp(date: Date) {
    const { month } = system()
    const first = firstMonth()
    const last = lastMonth()
    let result = month(date)
    if (last && result > month(last, 1 - count())) result = month(last, 1 - count())
    if (first && result < month(first)) result = month(first)
    return result
  }
  function windowFor(date: Date, start: Date) {
    if (date < start) return clamp(date)
    if (date >= system().month(start, count())) return clamp(system().month(date, 1 - count()))
    return start
  }
  // Moving a controlled cursor inside the current window must not rebuild
  // the grid between pointerdown and click.
  const month = createMemo(() => {
    const explicit = toLocalDate(read(props.month))
    if (explicit) return clamp(explicit)
    const current = clamp(internalMonth())
    const day = controlledDay()
    return day ? windowFor(day, current) : current
  }, { equals: sameDay })
  function changeMonth(next: Date, accepted: boolean) {
    if (accepted && props.month === undefined) internalMonth(next)
    props.onMonthChange?.(next)
  }
  function setMonth(date: Date) {
    if (props.disableNavigation) return
    const next = clamp(date)
    if (sameDay(month(), next)) return
    let accepted = true
    if (props.onFocusChange || controlledDay()) {
      const calendar = system()
      const last = addDays(calendar.month(next, 1), -1)
      const offset = calendar.calendarDate(tabStop() ?? focused()).day - 1
      let target = addDays(next, Math.min(offset, calendar.calendarDate(last).day - 1))
      if (!available(target)) {
        target = next
        while (target <= last && !available(target)) target = addDays(target, 1)
      }
      if (target <= last) accepted = requestFocus(target)
    }
    changeMonth(next, accepted)
  }
  const step = (direction: number) => clamp(system().month(month(), direction * (props.pagedNavigation ? count() : 1)))
  function disabled(day: Date) {
    const min = toLocalDate(props.minValue)
    const max = toLocalDate(props.maxValue)
    const first = firstMonth()
    const last = lastMonth()
    return !!(min && day < min) || !!(max && day > max) || !!(first && day < system().month(first)) ||
      !!(last && day >= system().month(last, 1)) || matchesDate(day, props.disabled)
  }
  const available = (day: Date) => !disabled(day) && !matchesDate(day, props.hidden)
  function contains(day: Date, offset = 0, length = count()) {
    const { month: start } = system()
    return day >= start(month(), offset) && day < start(month(), offset + length)
  }
  function tabStop() {
    const selected = firstSelected(selection())
    for (const day of [focused(), selected, today()]) {
      if (day && contains(day) && available(day)) return day
    }
    const end = system().month(month(), count())
    for (let day = month(); day < end; day = addDays(day, 1)) if (available(day)) return day
    return undefined
  }
  function reveal(date: Date) {
    const before = month()
    const next = windowFor(date, before)
    const accepted = requestFocus(date)
    if (!props.disableNavigation && !sameDay(before, next)) changeMonth(next, accepted)
    return accepted
  }
  function choose(day: Date, modifiers: CalendarDayModifiers, event: MouseEvent) {
    if (event.defaultPrevented || modifiers.disabled || modifiers.unavailable || props.readOnly) return
    const current = selection()
    const next = selectDay(current, day, props)
    if (next === current) return
    if (!('selected' in props) && !('value' in props)) internalSelection(next)
    if (props.mode === 'range') {
      const range = next as CalendarDateRange | undefined
      props.onSelect?.(range, day, modifiers, event)
      if (props.onValueChange) props.onValueChange(range ?? null)
      else if (range) props.onChange?.(range)
    } else if (props.mode === 'multiple' || props.selectionMode === 'multiple') {
      const dates = next as Date[] | undefined
      props.onSelect?.(dates, day, modifiers, event)
      if (props.onValueChange) props.onValueChange(dates ?? null)
      else props.onChange?.(dates ?? [])
    } else {
      const date = next as Date | undefined
      props.onSelect?.(date, day, modifiers, event)
      const notify = props.onValueChange ?? props.onChange
      notify?.(date ?? null)
    }
    reveal(day)
  }

  function navigate(event: KeyboardEvent, day: Date) {
    const target = event.currentTarget as HTMLElement
    const root = target.closest<HTMLElement>('[data-slot="calendar"]')
    if (!root || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return
    const rtl = target.ownerDocument.defaultView?.getComputedStyle(root).direction === 'rtl'
    const next = system().move(day, event.key, rtl, event.shiftKey)
    if (!next) return
    event.preventDefault()
    const direction = event.key === 'Home' ? 1 : event.key === 'End' ? -1 : next < day ? -1 : 1
    let dest = next
    for (let i = 0; !available(dest); i++) {
      if (i >= 366 || (i >= 6 && (event.key === 'Home' || event.key === 'End'))) return
      dest = addDays(dest, direction)
    }
    if (props.disableNavigation && !contains(dest)) return
    if (reveal(dest)) focusDay(root, dest)
  }

  return {
    props, requestFocus, contains, locale, firstMonth, lastMonth, selection, count,
    system: () => system(), month: () => month(), setMonth, step, disabled, today, tabStop, choose, navigate,
  }
}

function daySelector(day: Date) {
  return '[data-date="' + dateKey(day) + '"]:not([data-outside-month])'
}

function syncFocus(root: HTMLElement | null, day?: Date) {
  if (!root || !day) return
  const previous = root.querySelector<HTMLElement>('[data-date][tabindex="0"]')
  const current = root.querySelector<HTMLElement>(daySelector(day))
  if (!current || current === previous) return
  if (previous) previous.tabIndex = -1
  current.tabIndex = 0
  if (previous && root.ownerDocument.activeElement === previous) current.focus()
}

function focusDay(root: HTMLElement | null, day: Date) {
  queueMicrotask(() => {
    // Let the browser reveal the day when keyboard navigation moves
    // into a different month in a scrollable popover.
    root?.querySelector<HTMLElement>(daySelector(day))?.focus()
  })
}

const CalendarContext = createContext<ReturnType<typeof createCalendarScope> | null>(null)

function useCalendar() {
  const context = useContext(CalendarContext)
  if (!context) throw new Error('Calendar parts must be used inside Calendar')
  return context
}

export function RangeCalendar(props: RangeCalendarProps) {
  return <Calendar {...props} mode="range" numberOfMonths={props.numberOfMonths ?? 2} />
}

export function Calendar(props: CalendarProps) {
  const inherited = useLocale()
  const direction = useContext(Direction.DirectionContext)
  const context = untrack(() => createCalendarScope(props, inherited))
  // Keep the DOM spread independent of cursor changes. Reading focusedValue
  // while collecting rest would recreate every grid row on pointer focus.
  const dom = mergeProps(props, { focusedValue: null })
  const {
    class: classProp, className = classProp, dir, children, mode, selectionMode, value, defaultValue, onValueChange, onChange, selected, defaultSelected, onSelect, month, defaultMonth,
    onMonthChange, focusedValue, defaultFocusedValue, onFocusChange, locale, weekStartsOn, showOutsideDays, numberOfMonths, captionLayout, showWeekNumber, ISOWeek, fixedWeeks,
    min, max, required, resetOnSelect, excludeDisabled, disabled, isDateUnavailable, allowsNonContiguousRanges, hidden, fromYear, toYear, startMonth, endMonth, minValue, maxValue, today,
    readOnly, disableNavigation, hideNavigation, pagedNavigation, autoFocus, initialFocus, footer, dayContent, renderCell, formatters,
    components, classNames, modifiers, modifiersClassNames, modifiersStyles, buttonVariant, weekdayFormat, weeksInMonth, headerFormat, ref, ...rest
  } = dom
  let root: HTMLDivElement | null = null
  function attach(node: HTMLDivElement | null) {
    root = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  createEffect(() => {
    if (read(props.focusedValue) != null) syncFocus(root, context.tabStop())
  })
  onMount(() => {
    const day = context.tabStop()
    if ((autoFocus || initialFocus) && day) focusDay(root, day)
  })

  return (
    <CalendarContext.Provider value={context}>
      <div data-slot="calendar" dir={dir ?? direction} ref={attach} class={cn('group/calendar w-fit bg-background [--cell-size:2.25rem]', 'cn-calendar rounded-lg border p-3', classNames?.root, className)} {...rest}>
        {children ?? (
          <div data-slot="calendar-months" class={cn('flex flex-col gap-5 md:flex-row', classNames?.months)}>
            {Array.from({ length: context.count() }, (_, monthOffset) => (
              <section key={monthOffset} data-slot="calendar-month" class={classNames?.month}>
                <CalendarHeader class={classNames?.month_caption}>
                  {!hideNavigation && monthOffset === 0 ? <CalendarPrevButton /> : <span />}
                  <CalendarTitle monthOffset={monthOffset} />
                  {!hideNavigation && monthOffset === context.count() - 1 ? <CalendarNextButton /> : <span />}
                </CalendarHeader>
                <CalendarGrid monthOffset={monthOffset} />
              </section>
            ))}
          </div>
        )}
        {footer ? <div data-slot="calendar-footer" class="pt-3 text-sm" aria-live="polite">{footer}</div> : null}
      </div>
    </CalendarContext.Provider>
  )
}

export function CalendarHeader(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="calendar-header" class={cn('mb-2 grid grid-cols-[2rem_1fr_2rem] items-center gap-1', 'cn-calendar-caption', className)} {...rest} />
}

export function CalendarTitle(props: JSX.IntrinsicElements['span'] & { monthOffset?: number }) {
  const context = useCalendar()
  const { class: classProp, className = classProp, children, monthOffset = 0, ...rest } = props
  const renderTitle = () => {
    const { captionLayout = 'label', classNames, formatters, disableNavigation, headerFormat } = context.props
    const { month, monthsInYear, shift } = context.system()
    const current = month(context.month(), monthOffset)
    const locale = context.locale()
    const caption = formatters?.formatCaption?.(current) ?? new Intl.DateTimeFormat(locale, headerFormat ?? { month: 'long', year: 'numeric' }).format(current)
    if (captionLayout === 'label') return children ?? caption
    const changed = (event: Event) => {
      const day = toLocalDate((event.currentTarget as HTMLSelectElement).value)
      if (day) context.setMonth(month(day, -monthOffset))
    }
    const monthName = new Intl.DateTimeFormat(locale, { month: headerFormat?.month ?? 'short' })
    const year = new Intl.DateTimeFormat(locale, { year: headerFormat?.year ?? 'numeric' })
    const first = context.firstMonth()
    const last = context.lastMonth()
    const within = (date: Date) => (!first || date >= month(first)) && (!last || date <= month(last))
    const base = context.system().calendarDate(current).year
    const from = first ? context.system().calendarDate(first).year - base : -100
    const to = last ? context.system().calendarDate(last).year - base : 100
    const years = Array.from({ length: Math.max(1, to - from + 1) }, (_, i) => month(shift(current, 0, from + i)))
    const dropdown = cn('appearance-none rounded-sm bg-transparent py-1 ps-1 pe-5 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring', 'cn-calendar-dropdown-root', classNames?.dropdown)
    return (
      <>
        {captionLayout === 'dropdown-years' ? monthName.format(current) : (
          <span class="relative inline-flex">
            <select aria-label="Choose the Month" disabled={disableNavigation} class={dropdown} value={dateKey(current)} onChange={changed}>
              {monthsInYear(current).map(day => (
                <option key={dateKey(day)} value={dateKey(day)} disabled={!within(day)}>{formatters?.formatMonthDropdown?.(day) ?? monthName.format(day)}</option>
              ))}
            </select>
            <CalendarChevronDownIcon class="pointer-events-none absolute end-1 top-1/2 size-3 -translate-y-1/2" />
          </span>
        )}
        {captionLayout === 'dropdown-months' ? year.format(current) : (
          <span class="relative inline-flex">
            <select aria-label="Choose the Year" disabled={disableNavigation} class={dropdown} value={dateKey(current)} onChange={changed}>
              {years.map(day => <option key={dateKey(day)} value={dateKey(day)}>{formatters?.formatYearDropdown?.(day) ?? year.format(day)}</option>)}
            </select>
            <CalendarChevronDownIcon class="pointer-events-none absolute end-1 top-1/2 size-3 -translate-y-1/2" />
          </span>
        )}
      </>
    )
  }
  return (
    <span data-slot="calendar-title" aria-live="polite" class={cn('flex items-center justify-center gap-1 text-sm font-medium', 'cn-calendar-caption-label', context.props.classNames?.caption_label, className)} {...rest}>
      {renderTitle()}
    </span>
  )
}

function CalendarNavButton(props: ButtonProps & { delta: 1 | -1 }) {
  const context = useCalendar()
  const { class: classProp, className = classProp, children, onClick, delta, disabled, ...rest } = props
  const prev = delta < 0
  const activate = (event: MouseEvent) => {
    onClick?.(event as Parameters<NonNullable<typeof onClick>>[0])
    if (!event.defaultPrevented) context.setMonth(context.step(delta))
  }
  return (
    <button type="button" data-slot={prev ? 'calendar-prev' : 'calendar-next'} aria-label={prev ? 'Previous month' : 'Next month'}
      disabled={disabled || context.props.disableNavigation || sameDay(context.step(delta), context.month())}
      data-variant={context.props.buttonVariant ?? 'ghost'}
      class={cn(buttonVariants({ variant: context.props.buttonVariant ?? 'ghost', size: 'icon' }), 'size-8 text-xl rtl:rotate-180', context.props.classNames?.[prev ? 'button_previous' : 'button_next'], className)}
      onClick={activate} {...rest}>
      {children ?? (prev ? <CalendarChevronLeftIcon class="size-4" /> : <CalendarChevronRightIcon class="size-4" />)}
    </button>
  )
}

export function CalendarPrevButton(props: ButtonProps) {
  return <CalendarNavButton {...props} delta={-1} />
}

export function CalendarNextButton(props: ButtonProps) {
  return <CalendarNavButton {...props} delta={1} />
}

export function CalendarDayButton(props: CalendarDayProps) {
  const { class: classProp, className = classProp, children, day, modifiers = {}, disabled, locale, ...rest } = props
  const date = () => day instanceof Date ? day : day.date
  const single = () => modifiers.selected && !(modifiers.range_start || modifiers.range_end || modifiers.range_middle)
  return (
    <button
      type="button"
      role="gridcell"
      data-slot="calendar-day-button"
      data-date={dateKey(date())}
      data-day={date().toLocaleDateString(locale)}
      data-today={modifiers.today || undefined}
      data-state={modifiers.selected ? 'selected' : 'idle'}
      data-selected-single={single() || undefined}
      data-range-start={modifiers.rangeStart || modifiers.range_start || undefined}
      data-range-middle={modifiers.rangeMiddle || modifiers.range_middle || undefined}
      data-range-end={modifiers.rangeEnd || modifiers.range_end || undefined}
      data-outside-month={modifiers.outside || undefined}
      aria-current={modifiers.today ? 'date' : undefined}
      aria-selected={!!modifiers.selected}
      disabled={disabled || modifiers.disabled}
      class={cn(
        'cn-calendar-day-button flex size-[var(--cell-size,2.25rem)] flex-col items-center justify-center rounded-md text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
        modifiers.today && 'bg-accent font-semibold',
        modifiers.selected && 'bg-primary text-primary-foreground hover:bg-primary',
        modifiers.range_middle && 'rounded-none bg-accent text-accent-foreground hover:bg-accent',
        modifiers.outside && 'text-muted-foreground opacity-60',
        className,
      )}
      {...rest}
    >
      {children ?? date().getDate()}
    </button>
  )
}

export function CalendarDay(props: CalendarDayProps) {
  const context = useContext(CalendarContext)
  const DayButton = context?.props.components?.DayButton ?? CalendarDayButton
  return <DayButton {...props} />
}

export function CalendarGrid(props: CalendarGridProps) {
  const context = useCalendar()
  const { class: classProp, className = classProp, children, showOutsideDays, onDaySelect, monthOffset = 0, ...rest } = props
  const renderGrid = () => {
    if (children) return children
    const { classNames: styles, formatters, fixedWeeks, showWeekNumber, hidden, dayContent } = context.props
    const system = context.system()
    const locale = context.locale()
    const month = system.month(context.month(), monthOffset)
    const end = system.month(month, 1)
    const selection = context.selection()
    const today = context.today()
    const tabStop = untrack(context.tabStop)
    const days = system.days(month, fixedWeeks ?? context.props.weeksInMonth)
    const weekday = new Intl.DateTimeFormat(locale, { weekday: context.props.weekdayFormat ?? 'short' })
    const numeral = new Intl.DateTimeFormat(locale, { day: 'numeric' })
    const row = cn('grid items-center', showWeekNumber ? 'grid-cols-8' : 'grid-cols-7')
    const visible = read(showOutsideDays ?? context.props.showOutsideDays) ?? true
    const matchers = context.props.modifiers && Object.entries(context.props.modifiers)
    const classes = context.props.modifiersClassNames && Object.entries(context.props.modifiersClassNames)
    const stylesByModifier = context.props.modifiersStyles && Object.entries(context.props.modifiersStyles)
    const content = (day: Date, modifiers: CalendarDayModifiers) => {
      const child = dayContent?.(day, modifiers)
      const custom = context.props.renderCell
      if (!custom) return child ?? formatters?.formatDay?.(day) ?? numeral.format(day)
      const formattedDate = formatters?.formatDay?.(day) ?? numeral.format(day)
      const defaultChildren = child ?? formattedDate
      return custom({
        date: day, defaultChildren, formattedDate,
        isOutsideMonth: modifiers.outside, isOutsideVisibleRange: !context.contains(day),
        isDisabled: modifiers.disabled, isUnavailable: modifiers.unavailable,
        isReadOnly: !!context.props.readOnly, isToday: modifiers.today,
        get isWeekend() { return system.isWeekend(day) },
        isSelected: modifiers.selected, isSelectionStart: modifiers.rangeStart, isSelectionEnd: modifiers.rangeEnd,
      })
    }
    const renderCell = (day: Date) => {
      const outside = day < month || day >= end
      if ((!visible && outside) || matchesDate(day, hidden)) {
        return <span key={dateKey(day)} role="gridcell" aria-disabled="true" class={cn('size-[var(--cell-size)]', styles?.hidden)} />
      }
      const unavailable = !!context.props.isDateUnavailable?.(day)
      const state = dayState(day, unavailable && context.props.allowsNonContiguousRanges && context.props.mode === 'range'
        ? undefined : selection)
      // Keep built-in selection and disabled flags authoritative. Named
      // matchers are also available in dayContent, DayButton and onSelect.
      const modifiers: CalendarDayModifiers = {
        ...(matchers && Object.fromEntries(matchers.map(([name, rule]) => [name, matchesDate(day, rule)]))),
        ...state, outside, disabled: context.disabled(day), unavailable,
        today: sameDay(today, day),
        focused: !outside && sameDay(tabStop, day),
        range_start: state.rangeStart, range_end: state.rangeEnd, range_middle: state.rangeMiddle,
      }
      const active = (name: string) => Object.hasOwn(modifiers, name) && modifiers[name]
      const dayStyles = stylesByModifier?.filter(([name]) => active(name)).map(([, style]) => style)
      const handleFocus = (event: FocusEvent) => {
        const target = event.currentTarget as HTMLButtonElement
        const owner = target.closest<HTMLElement>('[data-slot="calendar"]')
        // Moving the visible month on pointer focus would remove an outside
        // day before its click. Reveal it when the selection is committed.
        if (!outside && !context.requestFocus(day)) {
          const retained = context.tabStop()
          if (retained && !sameDay(retained, day)) focusDay(owner, retained)
          return
        }
        const previous = owner?.querySelector<HTMLElement>('[data-date][tabindex="0"]')
        if (previous && previous !== target) previous.tabIndex = -1
        target.tabIndex = 0
      }
      const click = (event: MouseEvent) => {
        if (modifiers.unavailable || modifiers.disabled) return
        const root = (event.currentTarget as HTMLElement).closest<HTMLElement>('[data-slot="calendar"]')
        onDaySelect?.(day, event)
        context.choose(day, modifiers, event)
        if (!event.defaultPrevented) focusDay(root, context.tabStop() ?? day)
      }
      return (
        <CalendarDay
          key={dateKey(day)}
          day={{ date: day, outside }}
          locale={locale}
          modifiers={modifiers}
          data-unavailable={modifiers.unavailable || undefined}
          aria-disabled={modifiers.unavailable || undefined}
          tabIndex={modifiers.focused ? 0 : -1}
          style={dayStyles?.length ? Object.assign({}, ...dayStyles) : undefined}
          class={cn(
            styles?.day, styles?.day_button, outside && styles?.outside, modifiers.today && styles?.today,
            modifiers.disabled && styles?.disabled, modifiers.unavailable && 'text-muted-foreground line-through opacity-50',
            state.selected && styles?.selected,
            state.rangeStart && styles?.range_start, state.rangeMiddle && styles?.range_middle, state.rangeEnd && styles?.range_end,
            classes?.map(([name, value]) => active(name) && value),
          )}
          onFocus={handleFocus}
          onClick={click}
          onKeyDown={(event: KeyboardEvent) => context.navigate(event, day)}
        >
          {content(day, modifiers)}
        </CalendarDay>
      )
    }
    return (
      <>
        <div role="row" class={cn(row, styles?.weekdays)}>
          {showWeekNumber ? <span role="columnheader" class="text-center text-xs text-muted-foreground">#</span> : null}
          {days.slice(0, 7).map(date => (
            <span key={date.getDay()} role="columnheader" class={cn('py-1 text-center text-xs text-muted-foreground', styles?.weekday)}>
              {formatters?.formatWeekdayName?.(date) ?? weekday.format(date)}
            </span>
          ))}
        </div>
        {Array.from({ length: days.length / 7 }, (_, index) => (
          <div key={index} role="row" class={cn(row, styles?.week)}>
            {showWeekNumber ? (
              <span role="rowheader" data-slot="calendar-week-number" class={cn('text-center text-xs text-muted-foreground', styles?.week_number)}>
                {system.weekNumber(days[index * 7])}
              </span>
            ) : null}
            {days.slice(index * 7, index * 7 + 7).map(renderCell)}
          </div>
        ))}
      </>
    )
  }
  return (
    <div role="grid" data-slot="calendar-grid" aria-multiselectable={context.props.mode === 'range' || context.props.mode === 'multiple' || context.props.selectionMode === 'multiple'}
      class={cn('grid gap-1', context.props.classNames?.month_grid, className)} {...rest}>
      {renderGrid()}
    </div>
  )
}
