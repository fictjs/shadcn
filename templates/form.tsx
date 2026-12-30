import { createContext, onDestroy, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { Form as FormPrimitive, Slot } from '@fictjs/radix-ui'

import { cn } from '@/lib/cn'

export const Form = FormPrimitive.Root

type FieldOptions = {
  name: string
  error?: string | { message?: string }
  serverInvalid?: boolean
}

type FieldIdentity = { name: string; id: string }
type FieldControl<T> = {
  readonly name: string
  readonly value: T
  readonly error?: string
  onChange: (next: T | ((value: T) => T)) => void
}

export type FormRenderProps<T> = {
  field: FieldIdentity & FieldControl<T>
  fieldState: FormFieldState
}

type FormFieldProps<T> = Omit<Parameters<typeof FormPrimitive.Field>[0], 'name'> & {
  error?: FieldOptions['error']
} & ({
  name: string
  control?: never
  render?: (context: { field: FieldIdentity; fieldState: FormFieldState }) => FictNode
} | {
  name?: never
  control: FieldControl<T>
  render: (context: FormRenderProps<T>) => FictNode
})

function fieldState(id: string, props: FieldOptions) {
  type Reference = { id: string; present: () => boolean }
  const descriptions = createSignal<Reference[]>([])
  const messages = createSignal<Reference[]>([])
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
    get describedBy() {
      return [...descriptions(), ...messages()].filter(entry => entry.present()).map(entry => entry.id).join(' ') || undefined
    },
    setControlId(value?: string) { controlId(value) },
    setInvalid(value: boolean) { invalid(value) },
    register(message: boolean, preferred: string | undefined, fallback: string, present = () => true) {
      const ids = message ? messages : descriptions
      const current = untrack(ids)
      const base = message ? this.formMessageId : this.formDescriptionId
      const id = preferred ?? (current.some(entry => entry.id === base) ? fallback : base)
      const reference = { id, present }
      ids([...current, reference])
      onDestroy(() => ids(untrack(ids).filter(entry => entry !== reference)))
      return id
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

export function FormField<T>(props: FormFieldProps<T>) {
  const id = useId()
  const state = untrack(() => fieldState(id(), {
    get name() { return props.control ? props.control.name : props.name },
    get error() { return props.error ?? props.control?.error },
    get serverInvalid() { return props.serverInvalid },
  }))
  const { name, control, error, render, children, serverInvalid, ...rest } = props
  const field = {
    get name() { return state.name },
    get id() { return state.formItemId },
  }
  function renderField() {
    if (!props.control) return props.render ? props.render({ field, fieldState: state }) : props.children
    const current = props.control
    return props.render({
      fieldState: state,
      field: {
        get name() { return state.name },
        get id() { return state.formItemId },
        get value() { return current.value },
        get error() { return current.error },
        onChange: current.onChange,
      },
    })
  }
  return (
    <FieldContext.Provider value={state}>
      <FormPrimitive.Field name={state.name} data-slot='form-field' serverInvalid={!!state.error || serverInvalid} {...rest}>
        {renderField()}
      </FormPrimitive.Field>
    </FieldContext.Provider>
  )
}

export function FormItem(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='form-item' class={cn('grid gap-2', className)} {...rest} />
}

export function FormLabel(props: Parameters<typeof FormPrimitive.Label>[0]) {
  const state = useFormField()
  const { class: classProp, className = classProp, ...rest } = props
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
  const { as, asChild, children, class: classProp, className = classProp, id, onInvalid, onInput, ...rest } = props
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
      class={className}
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
  const { class: classProp, className = classProp, id, ...rest } = props
  const descriptionId = untrack(() => state.register(false, id, generated()))
  return <FormPrimitive.Message data-slot='form-description' id={descriptionId} class={cn('block text-sm text-muted-foreground', className)} {...rest} />
}

export function FormMessage(props: Parameters<typeof FormPrimitive.Message>[0]) {
  const state = useFormField()
  const generated = useId()
  const { class: classProp, className = classProp, children, id, ...rest } = props
  const message = () => state.error?.message || children
  // Reserve the ID across validation cycles, but only reference mounted content.
  const present = () => !!(message() || props.match)
  const messageId = untrack(() => state.register(true, id, generated(), present))
  return present() ? (
    <FormPrimitive.Message data-slot='form-message' id={messageId} class={cn('block text-sm font-medium text-destructive', className)} {...rest}>
      {message()}
    </FormPrimitive.Message>
  ) : null
}
