import {
  FormApi, getBy, makePathArray, type DeepKeys, type DeepValue, type StandardSchemaV1,
  type StandardSchemaV1Issue, type Updater,
} from '@tanstack/form-core'
import { batch, onDestroy, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

type Path<T> = DeepKeys<T> & string
type Field<T, K extends Path<T>> = DeepValue<T, K>
type Issues = Readonly<Record<string, readonly StandardSchemaV1Issue[]>>
const none: readonly StandardSchemaV1Issue[] = []

export interface FormOptions<T extends object> {
  defaultValues: T
  /** A synchronous Standard Schema validator. Values retain TanStack Form's input types. */
  schema?: StandardSchemaV1<NoInfer<T>, unknown>
  validateOn?: 'change' | 'submit'
  onSubmit?: (event: { value: T; signal: AbortSignal }) => void | Promise<void>
}

export interface FieldControl<T> {
  readonly name: string
  readonly value: T
  readonly error: string | undefined
  onChange: (next: Updater<T>) => void
}

export interface FormBinding<T extends object> {
  control: <K extends Path<T>>(name: K) => FieldControl<Field<T, K>>
  values: () => T
  value: <K extends Path<T>>(name: K) => Field<T, K>
  setValue: <K extends Path<T>>(name: K, value: Updater<Field<T, K>>) => void
  issues: (name?: Path<T> | '') => readonly StandardSchemaV1Issue[]
  error: (name?: Path<T> | '') => string | undefined
  dirty: () => boolean
  submitting: () => boolean
  submitted: () => boolean
  failure: () => unknown
  validate: () => boolean
  submit: (event?: { preventDefault: () => void }) => Promise<boolean>
  reset: (values?: T) => void
  dispose: () => void
}

/** Standalone form. Use useForm in a component for automatic disposal. */
export function createForm<T extends object>(options: FormOptions<T>): FormBinding<T> {
  let defaults = options.defaultValues
  let disposed = false
  let validated = false
  let subscription: (() => void) | undefined
  let active: { cancel: () => void } | undefined
  const failure = createSignal<unknown>(undefined)
  const submitted = createSignal(false)
  const submitting = createSignal(false)

  function build(values: T) {
    return new FormApi({
      defaultValues: values,
      validators: { onChange: options.schema },
    })
  }

  let api = build(defaults)
  const state = createSignal(api.state)
  // SSR can read initial values without mounting a store or registering listeners.
  function connect() {
    if (subscription) return
    const detach = api.mount()
    const unsubscribe = api.store.subscribe(() => state(api.state))
    subscription = () => { unsubscribe(); detach() }
  }

  function detach() {
    subscription?.()
    subscription = undefined
  }

  function cancelSubmit() {
    const previous = active
    active = undefined
    submitting(false)
    previous?.cancel()
  }

  function issues(name: Path<T> | '' = '') {
    const errors: Issues | undefined = state().errorMap.onChange
    return errors && Object.hasOwn(errors, name) ? errors[name] : none
  }

  function validate() {
    if (disposed) return false
    connect()
    validated = true
    return !api.validateSync('change').hasErrored
  }

  function setValue<K extends Path<T>>(name: K, next: Updater<Field<T, K>>) {
    if (disposed) return
    if (makePathArray(name).some(key => key === '__proto__' || key === 'prototype' || key === 'constructor')) {
      throw new Error('Invalid field path')
    }
    connect()
    batch(() => {
      submitted(false)
      failure(undefined)
      api.setFieldValue(name, next)
      cancelSubmit()
      // Headless fields have no FieldApi instance to run change validators.
      if (validated || options.validateOn === 'change') validate()
    })
  }

  async function submit(event?: { preventDefault: () => void }) {
    event?.preventDefault()
    if (disposed || active) return false
    const controller = new AbortController()
    let release!: () => void
    const cancelled = new Promise<void>(resolve => { release = resolve })
    const request = { cancel() { release(); controller.abort() } }
    active = request
    try {
      batch(() => {
        submitted(false)
        failure(undefined)
        submitting(true)
      })
      // This binding has only synchronous change validators. Keep the async
      // callback outside FormApi so a cancelled request cannot block a retry.
      if (!validate()) return false
      const value = api.state.values
      await Promise.resolve()
      if (active !== request) return false
      await Promise.race([options.onSubmit?.({ value, signal: controller.signal }), cancelled])
      if (active !== request) return false
      submitted(true)
      return true
    } catch (error) {
      if (active === request) failure(error)
      return false
    } finally {
      if (active === request) {
        active = undefined
        submitting(false)
      }
    }
  }

  function reset(values?: T) {
    if (disposed) return
    detach()
    if (values !== undefined) defaults = values
    api = build(defaults)
    validated = false
    batch(() => {
      state(api.state)
      submitted(false)
      failure(undefined)
      cancelSubmit()
    })
  }

  return {
    values: () => state().values,
    value: name => getBy(state().values, name),
    control: name => ({
      name,
      get value() { return getBy(state().values, name) },
      get error() { return issues(name)[0]?.message },
      onChange: next => setValue(name, next),
    }),
    setValue, issues, error: name => issues(name)[0]?.message,
    dirty: () => state().isDirty,
    submitting: () => !disposed && submitting(),
    submitted: () => submitted(),
    failure: () => failure(),
    validate, submit, reset,
    dispose() {
      if (disposed) return
      disposed = true
      detach()
      cancelSubmit()
    },
  }
}

export function useForm<T extends object>(options: FormOptions<T>): FormBinding<T> {
  const form = untrack(() => createForm(options))
  onDestroy(form.dispose)
  return form
}
