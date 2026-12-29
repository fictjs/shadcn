import { createContext, onDestroy, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { Form as FormPrimitive, Slot } from '@fictjs/radix-ui'

import { cn } from '@/lib/cn'

export const Form = FormPrimitive.Root

type FormFieldProps = Parameters<typeof FormPrimitive.Field>[0] & {
  error?: string | { message?: string }
  render?: (context: { field: { id: string; name: string }; fieldState: FormFieldState }) => FictNode
}

function fieldState(id: string, props: FormFieldProps) {
  const descriptions = createSignal<string[]>([])
  const messages = createSignal<string[]>([])
  const invalid = createSignal(false)
  const controlId = createSignal<string | undefined>(undefined)
  const error = () => typeof props.error === 'string' ? { message: props.error } : props.error
  return {
    id,
    get name() { return props.name },
    get formItemId() { return controlId() ?? id + '-form-item' },
    get formDescriptionId() { return id + '-form-item-description' },
    get formMessageId() { return id + '-form-item-message' },
    get error() { return error() },
    get invalid() { return !!(error() || props.serverInvalid || invalid()) },
    get describedBy() { return [...descriptions(), ...messages()].join(' ') || undefined },
    setControlId(value?: string) { controlId(value) },
    setInvalid(value: boolean) { invalid(value) },
    register(message: boolean, preferred: string | undefined, fallback: string) {
      const ids = message ? messages : descriptions
      const current = untrack(ids)
      const base = message ? this.formMessageId : this.formDescriptionId
      const next = preferred ?? (current.includes(base) ? fallback : base)
      ids([...current, next])
      onDestroy(() => ids(untrack(ids).filter(value => value !== next)))
      return next
    },
  }
}

type FormFieldState = ReturnType<typeof fieldState>
const FieldContext = createContext<FormFieldState | null>(null)

export function useFormField() {
  const state = useContext(FieldContext)
  if (!state) throw new Error('useFormField requires a FormField')
  return state
}

export function FormField(props: FormFieldProps) {
  const id = useId()
  const state = untrack(() => fieldState(id(), props))
  const { error, render, children, serverInvalid, ...rest } = props
  return (
    <FieldContext.Provider value={state}>
      <FormPrimitive.Field data-slot='form-field' serverInvalid={!!error || serverInvalid} {...rest}>
        {render ? render({ field: { name: state.name, id: state.formItemId }, fieldState: state }) : children}
      </FormPrimitive.Field>
    </FieldContext.Provider>
  )
}

export function FormItem(props: JSX.IntrinsicElements['div']) {
  const { class: className, ...rest } = props
  return <div data-slot='form-item' class={cn('grid gap-2', className)} {...rest} />
}

export function FormLabel(props: Parameters<typeof FormPrimitive.Label>[0]) {
  const state = useFormField()
  const { class: className, ...rest } = props
  return (
    <FormPrimitive.Label
      data-slot='form-label'
      htmlFor={state.formItemId}
      data-error={state.invalid}
      class={cn('text-sm font-medium leading-none data-[error=true]:text-destructive', className)}
      {...rest}
    />
  )
}

type ControlProps = Parameters<typeof FormPrimitive.Control>[0] & {
  as?: 'input'
  asChild?: boolean
  children?: FictNode
}

export function FormControl(props: ControlProps) {
  const state = useFormField()
  const { as, asChild, children, class: className, id, onInvalid, onInput, ...rest } = props
  untrack(() => state.setControlId(id))
  onDestroy(() => state.setControlId())
  const slotProps = { name: state.name, onInput, onInvalid, ...rest } as Record<string, unknown>
  const slotted = untrack(() => asChild || children != null)
  const check = (input: HTMLInputElement) => state.setInvalid(!input.validity.valid)
  const describedBy = () => [rest['aria-describedby'], state.describedBy].filter(Boolean).join(' ') || undefined
  return slotted ? (
    <Slot.Root
      data-slot='form-control'
      id={state.formItemId}
      aria-invalid={state.invalid || undefined}
      {...slotProps}
      aria-describedby={describedBy()}
      class={cn('w-full', className)}
    >{children}</Slot.Root>
  ) : (
    <FormPrimitive.Control
      data-slot='form-control'
      id={state.formItemId}
      class={cn('w-full', className)}
      aria-invalid={state.invalid || undefined}
      onInvalid={event => {
        onInvalid?.(event)
        check(event.currentTarget as HTMLInputElement)
      }}
      onInput={event => {
        onInput?.(event)
        check(event.currentTarget)
      }}
      {...rest}
    />
  )
}

export function FormDescription(props: Omit<JSX.IntrinsicElements['span'], 'textContent'>) {
  const state = useFormField()
  const generated = useId()
  const { class: className, id, ...rest } = props
  const descriptionId = untrack(() => state.register(false, id, generated()))
  return <FormPrimitive.Message data-slot='form-description' id={descriptionId} class={cn('block text-sm text-muted-foreground', className)} {...rest} />
}

export function FormMessage(props: Parameters<typeof FormPrimitive.Message>[0]) {
  const state = useFormField()
  const generated = useId()
  const { class: className, children, id, ...rest } = props
  const messageId = untrack(() => state.register(true, id, generated()))
  const message = () => state.error?.message || children
  return message() || props.match ? (
    <FormPrimitive.Message data-slot='form-message' id={messageId} class={cn('block text-sm font-medium text-destructive', className)} {...rest}>
      {message()}
    </FormPrimitive.Message>
  ) : null
}
