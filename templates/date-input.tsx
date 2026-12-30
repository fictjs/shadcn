import { parse } from 'chrono-node'
import { createMemo, untrack, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'

import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { toLocalDate } from '@fictjs/shadcn-primitives/calendar'
import { CalendarIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

export function parseDateInput(text: string, reference = new Date()): Date | undefined {
  const input = text.trim()
  if (!input) return undefined
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return toLocalDate(input)
  const [match] = parse(input, reference, { forwardDate: true })
  if (!match || match.text.length !== input.length) return undefined
  return toLocalDate(match.start.date())
}

export type DateInputProps = Omit<JSX.IntrinsicElements['input'], 'type' | 'value' | 'defaultValue'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (text: string) => void
  onDateChange?: (day: Date | undefined) => void
  referenceDate?: Date
  formatDate?: (date: Date) => string
  triggerLabel?: string
}

export function DateInput(props: DateInputProps) {
  const {
    class: classProp, className = classProp, onValueChange, onDateChange, formatDate, referenceDate, defaultValue, triggerLabel,
    value, onInput, onKeyDown, disabled, readOnly, ...rest
  } = props
  const open = createSignal(false)
  const text = createSignal(untrack(() => props.defaultValue ?? ''))
  const current = () => props.value ?? text()
  const parsed = createMemo(() => parseDateInput(current(), referenceDate))
  const month = createSignal(untrack(() => parsed() ?? referenceDate ?? new Date()))

  function change(next: string, day = parseDateInput(next, referenceDate)) {
    if (props.value === undefined) text(next)
    if (day) month(day)
    onValueChange?.(next)
    onDateChange?.(day)
  }
  function select(day?: Date) {
    const label = day ? formatDate?.(day) ?? new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(day) : ''
    change(label, day)
    open(false)
  }
  function toggle(next: boolean) {
    if (next) month(parsed() ?? referenceDate ?? new Date())
    open(next)
  }

  return (
    <div data-slot="date-input" class="relative min-w-0">
      <Input
        type="text" disabled={disabled} readOnly={readOnly} class={cn('pe-10', className)}
        value={current()} aria-invalid={current().length > 0 && !parsed()}
        aria-haspopup="dialog" aria-expanded={open()}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.isComposing || event.key !== 'ArrowDown' || disabled || readOnly) return
          event.preventDefault()
          toggle(true)
        }}
        onInput={event => {
          onInput?.(event)
          if (!event.defaultPrevented) change(event.currentTarget.value)
        }} {...rest}
      />
      <Popover open={open} onOpenChange={toggle}>
        <PopoverTrigger type="button" disabled={disabled || readOnly} aria-label={triggerLabel ?? 'Select date'}
          class="absolute end-1 top-1 inline-flex size-7 items-center justify-center rounded-sm hover:bg-accent disabled:opacity-50">
          <CalendarIcon class="size-4" />
        </PopoverTrigger>
        <PopoverContent align="end" class="w-auto p-0">
          <Calendar captionLayout="dropdown" autoFocus selected={parsed()} onSelect={select} month={month} onMonthChange={month} />
        </PopoverContent>
      </Popover>
    </div>
  )
}
