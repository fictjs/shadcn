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
  let controller: AbortController | undefined
  const failure = createSignal<unknown>(undefined)
  const submitted = createSignal(false)
  const submitting = createSignal(false)

  function build(values: T) {
    const core = new FormApi({
      defaultValues: values,
      validators: { onChange: options.schema },
      onSubmit: async ({ value }) => {
        const request = controller
        if (request && !request.signal.aborted && core === api) await options.onSubmit?.({ value, signal: request.signal })
      },
    })
    return core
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
    const previous = controller
    controller = undefined
    previous?.abort()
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
    controller?.abort()
    batch(() => {
      submitted(false)
      failure(undefined)
      api.setFieldValue(name, next)
      // Headless fields have no FieldApi instance to run change validators.
      if (validated || options.validateOn === 'change') validate()
    })
  }

  async function submit(event?: { preventDefault: () => void }) {
    event?.preventDefault()
    if (disposed || controller) return false
    connect()
    validated = true
    const request = new AbortController()
    controller = request
    const instance = api
    const values = instance.state.values
    submitted(false)
    failure(undefined)
    submitting(true)
    try {
      await instance.handleSubmit()
      const success = controller === request && !request.signal.aborted && instance.state.values === values && instance.state.isSubmitSuccessful
      if (success) submitted(true)
      return success
    } catch (error) {
      if (controller === request && !request.signal.aborted) failure(error)
      return false
    } finally {
      if (controller === request) {
        controller = undefined
        submitting(false)
      }
    }
  }

  function reset(values?: T) {
    if (disposed) return
    detach()
    if (values !== undefined) defaults = values
    // An old async submit can finish after reset. It must only write to its own store.
    api = build(defaults)
    validated = false
    batch(() => {
      state(api.state)
      submitting(false)
      submitted(false)
      failure(undefined)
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
    },
  }
}

export function useForm<T extends object>(options: FormOptions<T>): FormBinding<T> {
  const form = untrack(() => createForm(options))
  onDestroy(form.dispose)
  return form
}
