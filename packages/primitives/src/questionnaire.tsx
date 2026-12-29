import { createContext, createEffect, onDestroy, onMount, prop, untrack, useContext, type JSX, type FictNode } from 'fict'
import { createSignal, reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { useId } from '@fictjs/id'
import { renderElement, type RenderProps } from './render-element'

export type QuestionnaireItemStatus = 'unanswered' | 'answered' | 'skipped'
export type QuestionnaireShortcutMode = 'letters' | 'numbers'
export type QuestionnaireChoiceDefinition = { value: string; disabled?: boolean }
export type QuestionnaireItemDefinition = {
  name: string
  choices?: readonly QuestionnaireChoiceDefinition[]
  disabled?: boolean
  required?: boolean
}
export type QuestionnaireInputType = 'date' | 'datetime-local' | 'email' | 'month' | 'number' | 'password' |
  'search' | 'tel' | 'text' | 'time' | 'url' | 'week'

type ElementProps = JSX.IntrinsicElements
type Readable<T> = T | (() => T)
type ProgressState = { current: number; total: number; first: boolean; last: boolean }
type ChoiceState = {
  checked: boolean
  disabled: boolean
  invalid: boolean
  shortcut: string | null
  type: 'checkbox' | 'radio'
}
type InputState = { disabled: boolean; filled: boolean; invalid: boolean }
type ActionState = {
  current: number
  total: number
  visible: boolean
  status: QuestionnaireItemStatus
  shortcut: 'Enter' | null
  disabled: boolean
}

type RootProps = Omit<ElementProps['form'], 'defaultValue'> & {
  item?: Readable<string>
  defaultItem?: string
  items?: Readable<readonly QuestionnaireItemDefinition[]>
  onItemChange?: (name: string) => void
  shortcuts?: QuestionnaireShortcutMode
}
type ItemProps = Omit<ElementProps['fieldset'], 'name' | 'disabled'> & {
  name: string
  multiple?: Readable<boolean>
  disabled?: Readable<boolean>
  required?: Readable<boolean>
  invalid?: Readable<boolean>
  onStatusChange?: (status: QuestionnaireItemStatus) => void
}
type InputProps = Omit<ElementProps['input'], 'name' | 'type' | 'form' | 'value' | 'defaultValue'> & RenderProps<'input', InputState> & {
  type?: QuestionnaireInputType
  value?: Readable<string>
  defaultValue?: string
}
type ChoiceProps = Omit<ElementProps['label'], 'onChange'> & RenderProps<'label', ChoiceState> & {
  value: string
  disabled?: boolean
  checked?: Readable<boolean>
  defaultChecked?: boolean
  onChange?: ElementProps['input']['onChange']
}
type Answer = {
  element: HTMLInputElement | null
  disabled: () => boolean
  selected: () => boolean
  initial: () => boolean
  shortcut: () => string | undefined
  reset: () => void
  clear: () => void
  choice?: string
}
type Field = {
  name: string
  element: HTMLFieldSetElement | null
  status: () => QuestionnaireItemStatus
  disabled: () => boolean
  required: () => boolean
  reset: () => void
  skip: () => void
  validate: () => boolean
  focus: (invalid: boolean) => void
  answers: () => Answer[]
}
type Action = 'previous' | 'next' | 'submit' | 'skip'

function read<T>(value?: Readable<T>): T | undefined {
  return typeof value === 'function' ? (value as () => T)() : value
}

function flag(test: () => boolean) {
  return prop(() => test() ? '' : undefined)
}

function assign<T extends HTMLElement>(ref: ((node: T | null) => void) | { current: T | null } | undefined | null, node: T | null) {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

// The definition list supplies first-render order during SSR. Without definitions,
// use mounted controls and reconcile keyed moves in document order.
function collection<T extends { element: HTMLElement | null }>() {
  const entries = createSignal<T[]>([])
  function register(entry: T) {
    entries([...untrack(entries), entry])
    onDestroy(() => entries(untrack(entries).filter(value => value !== entry)))
  }
  function sort() {
    const current = untrack(entries)
    const ordered = [...current].sort((a, b) => {
      if (!a.element || !b.element || a.element === b.element) return 0
      return a.element.compareDocumentPosition(b.element) & 4 ? -1 : 1
    })
    if (ordered.some((value, index) => value !== current[index])) entries(ordered)
  }
  return { entries, register, sort }
}

function createRoot(props: RootProps) {
  const fields = collection<Field>()
  const local = createSignal<string | undefined>(props.defaultItem)
  const definitions = () => read(props.items)
  const definition = (name: string) => definitions()?.find(item => item.name === name)
  const field = (name: string) => fields.entries().find(item => item.name === name)
  const names = () => {
    const list = definitions()
    return list
      ? list.filter(item => !item.disabled && !field(item.name)?.disabled()).map(item => item.name)
      : fields.entries().filter(item => !item.disabled()).map(item => item.name)
  }
  const active = () => {
    const desired = read(props.item) ?? local()
    const order = names()
    return desired && order.includes(desired) ? desired : order[0]
  }
  const current = () => names().indexOf(active()) + 1
  const total = () => names().length
  const first = () => current() === 1
  const last = () => total() > 0 && current() === total()
  const currentField = () => field(active())
  const required = () => currentField()?.required() ?? definition(active())?.required ?? false
  const status = () => currentField()?.status() ?? 'unanswered'
  const visible = (action: Action) => total() > 0 && (
    action === 'previous' ? !first() : action === 'skip' ? !required() : action === 'next' ? !last() : last()
  )
  let form: HTMLFormElement | null = null
  let disposed = false
  let pending: { name: string; invalid: boolean } | undefined

  function go(name: string | undefined, invalid = false) {
    if (!name) return
    if (active() === name) {
      if (invalid) currentField()?.focus(true)
      return
    }
    pending = { name, invalid }
    if (props.item === undefined) local(name)
    props.onItemChange?.(name)
  }

  function navigate(action: Action) {
    if (!visible(action)) return
    const item = currentField()
    if (!item) return
    if (action === 'previous') {
      go(names()[current() - 2])
      return
    }
    if (action === 'skip') item.skip()
    else if (!item.validate()) {
      item.focus(true)
      return
    }
    if (last()) queueMicrotask(() => { if (!disposed) form?.requestSubmit() })
    else go(names()[current()])
  }

  function keyDown(event: KeyboardEvent) {
    const item = currentField()
    const target = event.target
    if (!item || event.defaultPrevented || event.isComposing || event.keyCode === 229 || !(target instanceof HTMLElement)) return
    const key = event.key
    const confirm = () => navigate(last() ? 'submit' : 'next')
    if (key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      if (!event.repeat) confirm()
      return
    }
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const answers = item.answers()
    const index = answers.findIndex(answer => answer.element === target)
    const answer = answers[index]
    const text = target.matches('textarea, select, input:not([type=radio]):not([type=checkbox])') || target.isContentEditable
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (!answers.length || (index < 0 && item.element !== target)) return
      if (text && (!(target instanceof HTMLInputElement) || target.value.trim() || !/^(email|password|search|tel|text|url)$/.test(target.type))) return
      const delta = key === 'ArrowDown' ? 1 : -1
      const next = index < 0
        ? answers.find(value => value.selected()) ?? answers[delta === 1 ? 0 : answers.length - 1]
        : answers[(index + delta + answers.length) % answers.length]
      if (!next?.element || next === answer || (target.matches('[type=radio]') && next.element.type === 'radio')) return
      event.preventDefault()
      next.element.focus()
      if (next.element.type === 'radio') next.element.click()
    } else if (key === 'Enter' && answer) {
      event.preventDefault()
      if (!event.repeat && answer.selected()) confirm()
    } else if (!text && (key === 'ArrowLeft' || key === 'ArrowRight') && !target.matches('[type=radio]')) {
      event.preventDefault()
      if (event.repeat) return
      if (key === 'ArrowLeft') navigate('previous')
      else if (status() !== 'unanswered') navigate('next')
    } else if (!text && props.shortcuts) {
      const match = answers.find(value => value.shortcut() === key.toUpperCase())
      if (!match?.element) return
      event.preventDefault()
      if (event.repeat) return
      match.element.focus()
      if (match.choice !== undefined) match.element.click()
    }
  }

  const handleKey: NonNullable<ElementProps['form']['onKeyDown']> = event => {
    props.onKeyDown?.(event)
    keyDown(event)
  }
  const submit: NonNullable<ElementProps['form']['onSubmit']> = event => {
    for (const name of names()) {
      const step = field(name)
      if (step && !step.validate()) {
        event.preventDefault()
        go(name, true)
        return
      }
    }
    props.onSubmit?.(event)
  }
  const reset: NonNullable<ElementProps['form']['onReset']> = event => {
    props.onReset?.(event)
    if (event.defaultPrevented || disposed) return
    // Native form reset applies the DOM defaults after this handler. A microtask
    // can run before that step for a user click and after it for form.reset().
    for (const step of fields.entries()) step.reset()
    const initial = props.defaultItem
    go(initial && names().includes(initial) ? initial : names()[0])
  }

  createEffect(() => {
    const name = active()
    if (pending?.name === name) {
      const invalid = pending.invalid
      pending = undefined
      queueMicrotask(() => { if (!disposed && active() === name) currentField()?.focus(invalid) })
    }
  })
  onMount(() => {
    if (!form || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(fields.sort)
    observer.observe(form, { childList: true, subtree: true })
    onDestroy(() => observer.disconnect())
  })
  onDestroy(() => { disposed = true; form = null })
  return {
    current, total, first, last, active, fields, definition, status, visible, navigate,
    handleKey, submit, reset, get shortcuts() { return props.shortcuts },
    setForm(node: HTMLFormElement | null) { form = node; assign(props.ref, node) },
  }
}

type Scope = ReturnType<typeof createRoot>
const ScopeContext = createContext<Scope | null>(null)

function useRoot() {
  const scope = useContext(ScopeContext)
  if (!scope) throw new Error('Questionnaire parts require a Questionnaire.Root')
  return scope
}

function progressState(scope: Scope) {
  return {
    'data-current': prop(scope.current),
    'data-total': prop(scope.total),
    'data-first': flag(scope.first),
    'data-last': flag(scope.last),
  }
}

// Hold one form and registration scope for the lifetime of this root.
// Reading changing settings while constructing either would remount the fields.
function rootElement(props: RootProps, scope: Scope) {
  const { children, item, items, defaultItem, onItemChange, shortcuts, ...rest } = props
  const attributes = Object.fromEntries(Object.keys(rest).map(key => [
    key, key.startsWith('on') || key === 'ref' ? rest[key as keyof typeof rest] : prop(() => props[key as keyof RootProps]),
  ]))
  return jsx('form', {
    noValidate: true, ...attributes, ...progressState(scope), 'data-shortcuts': prop(() => props.shortcuts),
    children, ref: scope.setForm, onSubmit: scope.submit, onReset: scope.reset, onKeyDown: scope.handleKey,
  })
}

function Root(props: RootProps): JSX.Element {
  const scope = untrack(() => createRoot(props))
  const element = untrack(() => rootElement(props, scope))
  return <ScopeContext.Provider value={scope}>{element}</ScopeContext.Provider>
}

type ProgressProps = ElementProps['div'] & RenderProps<'div', ProgressState>

function Progress(props: ProgressProps): JSX.Element {
  const scope = useRoot()
  const label = () => scope.total() ? 'Question ' + scope.current() + ' of ' + scope.total() : ''
  const attributes = {
    role: 'progressbar', 'aria-label': 'Questionnaire progress', 'aria-live': 'polite',
    'aria-valuemin': prop(() => scope.total() ? 1 : undefined),
    'aria-valuemax': prop(() => scope.total() || undefined),
    'aria-valuenow': prop(() => scope.current() || undefined),
    'aria-valuetext': prop(label), ...progressState(scope), ...props,
    children: props.children ?? reactive(label),
  }
  return renderElement('div', attributes, {
    get current() { return scope.current() },
    get total() { return scope.total() },
    get first() { return scope.first() },
    get last() { return scope.last() },
  })
}

function createField(scope: Scope, props: ItemProps) {
  const { name } = props
  const options = collection<Answer>()
  const answers = () => options.entries().filter(answer => !answer.disabled())
  const skipped = createSignal(false)
  const attempted = createSignal(false)
  const descriptions = createSignal<string[]>([])
  const errors = createSignal<string[]>([])
  const selected = createSignal<Answer | undefined>(undefined)
  const definition = () => scope.definition(name)
  const disabled = () => !!(read(props.disabled) || definition()?.disabled)
  const required = () => !!(read(props.required) ?? definition()?.required)
  const multiple = () => !!read(props.multiple)
  const active = () => scope.active() === name
  const checked = (answer: Answer) => !skipped() && (multiple() || (
    answers().find(a => a === selected() && a.initial()) ?? answers().find(a => a.initial())
  ) === answer) && answer.initial()
  const status = (): QuestionnaireItemStatus => skipped() && !required()
    ? 'skipped' : answers().some(answer => answer.selected()) ? 'answered' : 'unanswered'
  const valid = () => disabled() || status() === 'skipped' || (!read(props.invalid) && status() === 'answered')
  const invalid = () => !valid() && (!!read(props.invalid) || attempted())
  const describedBy = () => [
    props['aria-describedby'], ...descriptions(), ...(invalid() ? errors() : []),
  ].filter(Boolean).join(' ') || undefined

  function describe(id: string, error: boolean) {
    const ids = error ? errors : descriptions
    ids([...untrack(ids), id])
    onDestroy(() => ids(untrack(ids).filter(value => value !== id)))
  }

  function change(answer: Answer) {
    skipped(false)
    if (!multiple()) {
      for (const option of options.entries()) {
        if (option !== answer && option.choice !== undefined) option.clear()
      }
      selected(answer)
    }
  }

  function shortcut(answer: Answer) {
    if (answer.choice === undefined || answer.disabled() || !scope.shortcuts) return
    const choices = definition()?.choices?.filter(item => !item.disabled)
    const index = choices
      ? choices.findIndex(choice => choice.value === answer.choice)
      : answers().filter(option => option.choice !== undefined).indexOf(answer)
    const keys = scope.shortcuts === 'letters' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '123456789'
    return keys[index]
  }

  const field: Field = {
    name, element: null, status, answers, required, disabled,
    skip() {
      if (required()) return
      skipped(true)
      attempted(false)
      selected(undefined)
      for (const answer of options.entries()) answer.clear()
    },
    validate() {
      if (!valid()) attempted(true)
      return valid()
    },
    reset() {
      attempted(false)
      skipped(false)
      selected(undefined)
      const controls = options.entries()
      for (const answer of controls) answer.reset()
      // Resolve radio exclusivity only once all choices have reset.
      for (const answer of controls) {
        if (answer.element && answer.choice !== undefined) {
          answer.element.defaultChecked = answer.selected()
          answer.element.checked = answer.selected()
        }
      }
    },
    focus(invalid) {
      if (!active()) return
      const selected = answers().find(answer => answer.selected())
      const target = invalid ? answers()[0]?.element : selected?.element
      ;(target ?? field.element)?.focus()
    },
  }

  scope.fields.register(field)
  let previous: QuestionnaireItemStatus | undefined
  createEffect(() => {
    const next = status()
    if (previous !== undefined && previous !== next) untrack(() => props.onStatusChange?.(next))
    previous = next
  })
  onMount(() => {
    if (!field.element || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver(options.sort)
    observer.observe(field.element, { childList: true, subtree: true })
    onDestroy(() => observer.disconnect())
  })

  return {
    field, active, disabled, required, invalid, multiple, status, skipped, answers, get shortcuts() { return scope.shortcuts },
    options, change, shortcut, checked, describe, describedBy, definition,
    ref(node: HTMLFieldSetElement | null) { field.element = node; assign(props.ref, node) },
  }
}

type FieldContextValue = ReturnType<typeof createField>
const FieldContext = createContext<FieldContextValue | null>(null)

function useField() {
  const field = useContext(FieldContext)
  if (!field) throw new Error('Questionnaire item parts require a Questionnaire.Item')
  return field
}

function fieldState(field: FieldContextValue) {
  return {
    'data-status': prop(field.status),
    'data-active': flag(field.active),
    'data-shortcuts': prop(() => field.shortcuts),
    'data-multiple': flag(field.multiple),
    'data-required': flag(field.required),
    'data-invalid': flag(field.invalid),
    'data-disabled': flag(field.disabled),
  }
}

function Item(props: ItemProps): JSX.Element {
  const field = createField(useRoot(), props)
  const { children, disabled, invalid, required, multiple, onStatusChange, ...rest } = props
  const element = jsx('fieldset', {
    tabIndex: -1, ...rest, ...fieldState(field), children,
    ref: field.ref,
    hidden: prop(() => !field.active()),
    disabled: prop(field.disabled),
    'aria-describedby': prop(field.describedBy),
    'aria-invalid': prop(() => field.invalid() || undefined),
    'aria-required': prop(() => field.required() || undefined),
  })
  return <FieldContext.Provider value={field}>{element}</FieldContext.Provider>
}

function Title(props: ElementProps['legend'] & RenderProps<'legend'> & { as?: 'legend' | 'h1' | 'h2' | 'h3' }): JSX.Element {
  const { as = 'legend', ...rest } = props
  const field = useField()
  return as === 'legend' || rest.render
    ? renderElement('legend', { ...fieldState(field), ...rest }, {})
    : jsx(as, { ...fieldState(field), ...rest })
}

function Description(props: ElementProps['p'] & RenderProps<'p'>): JSX.Element {
  const field = useField()
  const generated = useId()
  const id = untrack(() => props.id ?? generated())
  field.describe(id, false)
  return renderElement('p', { ...fieldState(field), ...props, id }, {})
}

function Choices(props: ElementProps['div'] & RenderProps<'div', { shortcuts: QuestionnaireShortcutMode | null }>): JSX.Element {
  const field = useField()
  return renderElement('div', { ...fieldState(field), ...props }, {
    get shortcuts() { return field.shortcuts ?? null },
  })
}

function ErrorMessage(props: ElementProps['p'] & RenderProps<'p', { invalid: boolean }>): JSX.Element {
  const field = useField()
  const generated = useId()
  const id = untrack(() => props.id ?? generated())
  field.describe(id, true)
  return renderElement('p', {
    ...props, id, ...fieldState(field),
    role: prop(() => field.invalid() ? 'alert' : undefined),
    hidden: prop(() => !field.invalid()),
    children: props.children ?? reactive(() => field.required() ? 'Choose an answer to continue.' : 'Choose an answer or skip this question.'),
  }, { get invalid() { return field.invalid() } })
}

function createChoice(field: FieldContextValue, props: ChoiceProps, id: string) {
  const checked = createSignal(!!props.defaultChecked)
  const definition = () => field.definition()?.choices?.find(choice => choice.value === props.value)
  const answer: Answer = {
    choice: props.value,
    element: null,
    initial: () => read(props.checked) ?? checked(),
    selected: () => field.checked(answer),
    disabled: () => field.disabled() || !!props.disabled || !!definition()?.disabled,
    shortcut: () => field.shortcut(answer),
    clear() { checked(false) },
    reset() { checked(!!props.defaultChecked) },
  }
  const change: NonNullable<ChoiceProps['onChange']> = event => {
    const value = event.currentTarget.checked
    props.onChange?.(event)
    if (!event.defaultPrevented && !answer.disabled()) {
      checked(value)
      if (answer.initial() === value) field.change(answer)
    }
    event.currentTarget.checked = answer.selected()
  }
  const state: ChoiceState = {
    get checked() { return answer.selected() },
    get disabled() { return answer.disabled() },
    get invalid() { return field.invalid() },
    get shortcut() { return answer.shortcut() ?? null },
    get type() { return field.multiple() ? 'checkbox' as const : 'radio' as const },
  }
  return { id, answer, change, field, state }
}

const ChoiceContext = createContext<ReturnType<typeof createChoice> | null>(null)

function useChoice() {
  const choice = useContext(ChoiceContext)
  if (!choice) throw new Error('Questionnaire choice parts require a Questionnaire.Choice')
  return choice
}

function answerState(answer: Answer) {
  const keys = () => [answer.shortcut(), answer.selected() && 'Enter'].filter(Boolean).join(' ') || undefined
  return {
    'data-checked': flag(answer.selected),
    'data-unchecked': flag(() => !answer.selected()),
    'data-disabled': flag(answer.disabled),
    'data-shortcut': prop(answer.shortcut),
    'aria-keyshortcuts': prop(keys),
  }
}

function Choice(props: ChoiceProps): JSX.Element {
  const id = useId()
  const choice = createChoice(useField(), props, untrack(() => id()))
  const { value, disabled, checked, defaultChecked, onChange, ...rest } = props
  const element = renderElement('label', {
    ...rest, ...answerState(choice.answer), 'data-multiple': flag(choice.field.multiple),
    'data-type': prop(() => choice.field.multiple() ? 'checkbox' : 'radio'),
    'data-invalid': flag(choice.field.invalid),
  }, choice.state)
  return <ChoiceContext.Provider value={choice}>{element}</ChoiceContext.Provider>
}

type ChoiceInputProps = Omit<ElementProps['input'], 'name' | 'type' | 'checked' | 'defaultChecked' | 'value' | 'defaultValue'> & RenderProps<'input', ChoiceState>

function ChoiceInput(props: ChoiceInputProps): JSX.Element {
  const { id, answer, change, field, state } = useChoice()
  untrack(() => field.options.register(answer))
  return untrack(() => renderElement('input', {
    id, ...props, ...answerState(answer),
    type: prop(() => field.multiple() ? 'checkbox' : 'radio'),
    name: prop(() => field.skipped() ? undefined : field.field.name),
    value: answer.choice,
    'aria-invalid': prop(() => field.invalid() || undefined),
    disabled: prop(answer.disabled),
    checked: prop(answer.selected),
    required: prop(() => !field.multiple() && field.required() && !field.answers().some(a => a.choice === undefined)),
    ref(node: HTMLInputElement | null) { answer.element = node; assign(props.ref, node) },
    onChange(event: Parameters<NonNullable<ChoiceProps['onChange']>>[0]) {
      props.onChange?.(event)
      change(event)
    },
  }, state))
}

function ChoiceLabel(props: ElementProps['span'] & RenderProps<'span'>): JSX.Element {
  const { answer } = useChoice()
  return renderElement('span', { ...props, ...answerState(answer) }, {})
}

function ChoiceShortcut(props: ElementProps['span'] & RenderProps<'span', { shortcut: string | null }>): JSX.Element {
  const { answer } = useChoice()
  return renderElement('span', {
    'aria-hidden': true, ...props, ...answerState(answer),
    hidden: prop(() => !answer.shortcut()),
    children: props.children ?? reactive(answer.shortcut),
  }, { get shortcut() { return answer.shortcut() ?? null } })
}

function Input(props: InputProps): JSX.Element {
  const field = useField()
  const id = useId()
  const value = createSignal(props.defaultValue ?? '')
  const current = () => read(props.value) ?? value()
  const filled = () => !!current().trim()
  const answer: Answer = {
    element: null,
    disabled: () => field.disabled() || !!props.disabled,
    initial: filled,
    selected: () => field.checked(answer),
    shortcut: () => field.shortcut(answer),
    clear() { value('') },
    reset() {
      value(props.defaultValue ?? '')
      if (answer.element) {
        answer.element.defaultValue = current()
        answer.element.value = current()
      }
    },
  }
  untrack(() => field.options.register(answer))
  const { value: controlled, defaultValue, ...rest } = props
  const onInput: NonNullable<ElementProps['input']['onInput']> = event => {
    props.onInput?.(event)
    if (!event.defaultPrevented && !answer.disabled()) {
      value(event.currentTarget.value)
      if (filled()) field.change(answer)
    }
    if (event.currentTarget.value !== current()) event.currentTarget.value = current()
  }
  return untrack(() => renderElement('input', {
    type: 'text', id: id(), ...rest, ...answerState(answer),
    'aria-invalid': prop(() => field.invalid() || undefined),
    ref(node: HTMLInputElement | null) { answer.element = node; assign(props.ref, node) },
    name: prop(() => answer.selected() ? field.field.name : undefined),
    form: prop(() => answer.selected() ? undefined : ''),
    disabled: prop(answer.disabled),
    value: prop(current), onInput,
    'data-filled': flag(filled),
    'data-empty': flag(() => !filled()),
  }, {
    get disabled() { return answer.disabled() },
    get filled() { return filled() },
    get invalid() { return field.invalid() },
  }))
}

type ButtonProps = ElementProps['button'] & RenderProps<'button', ActionState>

function ActionButton(props: ButtonProps, action: Action, label: string): JSX.Element {
  const scope = useRoot()
  const hidden = () => !scope.visible(action)
  const { children, ...rest } = props
  const onClick: NonNullable<ButtonProps['onClick']> = event => {
    props.onClick?.(event)
    if (!event.defaultPrevented && action !== 'submit') scope.navigate(action)
  }
  const shortcut = (): 'Enter' | undefined => !hidden() && !props.disabled && (action === 'next' || action === 'submit') ? 'Enter' : undefined
  const attributes = {
    type: action === 'submit' ? 'submit' : 'button',
    ...rest, ...progressState(scope), onClick,
    'data-status': prop(scope.status),
    'data-visible': flag(() => !hidden()),
    'data-hidden': flag(hidden),
    hidden: prop(hidden), inert: prop(hidden),
    'aria-hidden': prop(() => hidden() || undefined),
    'aria-keyshortcuts': prop(shortcut),
    'data-shortcut': prop(shortcut),
    tabIndex: prop(() => hidden() ? -1 : props.tabIndex),
    children: children ?? label,
  }
  return renderElement('button', attributes, {
    get current() { return scope.current() },
    get total() { return scope.total() },
    get status() { return scope.status() },
    get visible() { return !hidden() },
    get shortcut() { return shortcut() ?? null },
    get disabled() { return !!props.disabled },
  })
}

function Previous(props: ButtonProps): JSX.Element {
  return ActionButton(props, 'previous', 'Previous')
}

function Skip(props: ButtonProps): JSX.Element {
  return ActionButton(props, 'skip', 'Skip')
}

function Next(props: ButtonProps): JSX.Element {
  return ActionButton(props, 'next', 'Next')
}

function Submit(props: ButtonProps): JSX.Element {
  return ActionButton(props, 'submit', 'Submit')
}

export const Questionnaire = {
  Root, Progress, Item, Title, Description, Choices, Choice, ChoiceInput, ChoiceLabel, ChoiceShortcut,
  Input, Error: ErrorMessage,
  Previous, Skip, Next, Submit,
}
