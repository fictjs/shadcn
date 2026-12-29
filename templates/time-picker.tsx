import { onDestroy, onMount, untrack, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export type TimePickerProps = Omit<JSX.IntrinsicElements['input'], 'type' | 'value' | 'defaultValue'> & {
  value?: string | (() => string)
  defaultValue?: string
  onValueChange?: (time: string) => void
  precision?: 'minute' | 'second'
}

export function TimePicker(props: TimePickerProps) {
  const {
    class: classProp, className = classProp, value, defaultValue, precision = 'minute', step, onInput, onValueChange, ref, ...rest
  } = props
  const initial = untrack(() => props.defaultValue ?? '')
  const local = createSignal(initial)
  const current = () => typeof props.value === 'function' ? props.value() : props.value ?? local()
  let form: HTMLFormElement | null = null
  let input: HTMLInputElement | null = null
  function attach(node: HTMLInputElement | null) {
    input = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  let pending: ReturnType<typeof setTimeout> | undefined
  function reset(event: Event) {
    // A microtask may run before the browser resets native inputs.
    clearTimeout(pending)
    pending = setTimeout(() => {
      if (event.defaultPrevented || !input) return
      local(initial)
      input.value = current()
    })
  }
  onMount(() => {
    queueMicrotask(() => {
      form = input?.form ?? null
      form?.addEventListener('reset', reset)
    })
  })
  onDestroy(() => {
    clearTimeout(pending)
    form?.removeEventListener('reset', reset)
  })
  return (
    <Input
      {...rest}
      ref={attach}
      type="time"
      data-slot="time-picker"
      class={cn('tabular-nums', className)}
      step={step ?? (precision === 'second' ? 1 : 60)}
      value={current()}
      onInput={event => {
        onInput?.(event)
        if (event.defaultPrevented) return
        const input = event.currentTarget
        if (props.value === undefined) local(input.value)
        onValueChange?.(input.value)
        if (props.value !== undefined && current() !== input.value) input.value = current()
      }}
    />
  )
}
