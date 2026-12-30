import { onDestroy, onMount, untrack, useContext, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction } from '@fictjs/radix-ui'
import { useLocale } from '@/components/ui/direction'
import { buttonVariants } from '@/components/ui/button'
import { Calendar, type CalendarDateRange, type CalendarProps } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { dateKey } from '@fictjs/shadcn-primitives/calendar'
import { CalendarIcon, ChevronDownIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

type PickerOptions<T> = {
  value?: T | null | (() => T | null | undefined)
  defaultValue?: T
  onValueChange?: (value: T | undefined) => void
  open?: boolean | (() => boolean)
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placeholder?: string
  locale?: string
  formatDate?: (day: Date) => string
  name?: string
  form?: string
  disabled?: boolean
  required?: boolean
  closeOnSelect?: boolean
  class?: string
  className?: string
  id?: string
  dir?: 'ltr' | 'rtl'
  'aria-label'?: string
  'aria-invalid'?: JSX.IntrinsicElements['button']['aria-invalid']
  'aria-describedby'?: string
  calendarProps?: Omit<CalendarProps, 'mode' | 'selectionMode' | 'value' | 'defaultValue' | 'onValueChange' | 'onChange' | 'onSelect' | 'selected' | 'defaultSelected'>
}

export type DatePickerProps = PickerOptions<Date> & { mode?: 'single' }
export type DateRangePickerProps = PickerOptions<CalendarDateRange> & { mode?: 'range'; endName?: string }

function createPicker(props: DatePickerProps | DateRangePickerProps, inherited: ReturnType<typeof useLocale>) {
  const initial = props.defaultValue
  const value = createSignal<Date | CalendarDateRange | undefined>(initial)
  const expanded = createSignal(props.defaultOpen ?? false)
  const current = () => {
    if (!('value' in props)) return value()
    return (typeof props.value === 'function' ? props.value() : props.value) ?? undefined
  }
  const open = () => !props.disabled && (typeof props.open === 'function' ? props.open() : props.open ?? expanded())
  const change = (next: boolean) => {
    if (next && props.disabled) return
    if (props.open === undefined) expanded(next)
    props.onOpenChange?.(next)
  }
  function select(next?: Date | CalendarDateRange) {
    if (!('value' in props)) value(next)
    if (props.mode === 'range') props.onValueChange?.(next as CalendarDateRange | undefined)
    else props.onValueChange?.(next as Date | undefined)
    if (props.closeOnSelect !== false && (next instanceof Date || next?.to)) change(false)
  }
  function format(day: Date) {
    if (props.formatDate) return props.formatDate(day)
    const locale = props.calendarProps?.locale
    const language = props.locale ?? (typeof locale === 'function' ? locale() : locale) ?? inherited.locale
    return new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(day)
  }
  const start = () => {
    const day = current()
    return day instanceof Date ? day : day?.from
  }
  const end = () => {
    const day = current()
    return day instanceof Date ? undefined : day?.to
  }
  const text = () => {
    const first = start()
    const last = end()
    if (!first) return props.placeholder ?? (props.mode === 'range' ? 'Pick a date range' : 'Pick a date')
    return last ? format(first) + ' – ' + format(last) : format(first)
  }
  function reset() {
    value(initial)
    expanded(false)
  }
  return { current, start, end, text, open, change, select, reset }
}

export function DateRangePicker(props: DateRangePickerProps) {
  return <DatePicker {...props} mode="range" />
}

export function DatePicker(props: DatePickerProps | (DateRangePickerProps & { mode: 'range' })) {
  const inherited = useLocale()
  const direction = useContext(Direction.DirectionContext)
  const state = untrack(() => createPicker(props, inherited))
  let field: HTMLInputElement | null = null
  let form: HTMLFormElement | null = null
  let lastField: HTMLInputElement | null = null
  let pending: ReturnType<typeof setTimeout> | undefined
  function reset(event: Event) {
    clearTimeout(pending)
    pending = setTimeout(() => {
      if (event.defaultPrevented) return
      state.reset()
      if (field) field.value = state.start() ? dateKey(state.start()!) : ''
      if (lastField) lastField.value = state.end() ? dateKey(state.end()!) : ''
    })
  }
  onMount(() => {
    queueMicrotask(() => {
      form = field?.form ?? null
      form?.addEventListener('reset', reset)
    })
  })
  onDestroy(() => {
    clearTimeout(pending)
    form?.removeEventListener('reset', reset)
  })
  const fieldName = (index: number) => props.mode === 'range' && index === 1 ? props.endName ?? props.name : props.name
  const calendar = props.calendarProps ?? {}
  const dir = () => props.dir ?? (calendar.dir === 'rtl' || calendar.dir === 'ltr' ? calendar.dir : direction)
  return (
    <>
      <Popover dir={dir()} open={state.open} onOpenChange={state.change}>
        <PopoverTrigger type="button" data-slot="date-picker" id={props.id} disabled={props.disabled}
            aria-label={props['aria-label']} aria-invalid={props['aria-invalid']} aria-describedby={props['aria-describedby']}
            dir={dir()}
            class={cn(buttonVariants({ variant: 'outline' }), 'gap-2 text-start font-normal', props.mode === 'range' ? 'justify-start' : 'justify-between', !state.start() && 'text-muted-foreground', props.className ?? props.class)}>
            {props.mode === 'range' ? <CalendarIcon class="size-4 shrink-0" /> : null}
            {state.text()}
            {props.mode === 'range' ? null : <ChevronDownIcon class="size-4 shrink-0" />}
        </PopoverTrigger>
        <PopoverContent align="start" class="w-auto max-w-[calc(100vw-2rem)] overflow-auto p-0" dir={dir()}>
          {props.mode === 'range' ? (
            <Calendar {...calendar} mode="range" numberOfMonths={calendar.numberOfMonths ?? 2}
              locale={props.locale ?? calendar.locale} dir={dir()} autoFocus required={props.required}
              selected={state.current() as CalendarDateRange | undefined} onSelect={state.select} />
          ) : (
            <Calendar {...calendar} mode="single" locale={props.locale ?? calendar.locale} dir={dir()} autoFocus required={props.required}
              selected={state.current() as Date | undefined} onSelect={state.select} />
          )}
        </PopoverContent>
      </Popover>
      <input ref={node => { field = node }} type={props.required ? 'date' : 'hidden'} class="sr-only" tabIndex={-1}
        name={fieldName(0)} form={props.form} required={props.required} disabled={props.disabled}
        value={state.start() ? dateKey(state.start()!) : ''} aria-label="Start date"
        onInvalid={event => { event.preventDefault(); if (!state.open()) state.change(true) }} />
      {props.mode === 'range' ? (
        <input ref={node => { lastField = node }} class="sr-only" type={props.required ? 'date' : 'hidden'} tabIndex={-1}
          name={fieldName(1)} form={props.form} required={props.required} disabled={props.disabled}
          value={state.end() ? dateKey(state.end()!) : ''} aria-label="End date"
          onInvalid={event => { event.preventDefault(); if (!state.open()) state.change(true) }} />
      ) : null}
    </>
  )
}
