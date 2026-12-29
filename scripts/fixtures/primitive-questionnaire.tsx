import type { JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Questionnaire as Q } from '@fictjs/shadcn-primitives/questionnaire'

function Note(props: JSX.IntrinsicElements['input'], state: { filled: boolean; invalid: boolean }) {
  return <input {...props} data-answer={state.filled ? 'filled' : 'blank'} data-error={String(state.invalid)} />
}

function ChoiceControl(props: JSX.IntrinsicElements['input'], state: { type: string; checked: boolean }) {
  return <input {...props} data-kind={state.type} data-selected={String(state.checked)} />
}

function Progress(props: JSX.IntrinsicElements['div'], state: { first: boolean; last: boolean }) {
  return <div {...props} data-edge={state.first ? 'first' : state.last ? 'last' : 'middle'} />
}

function Advance(props: JSX.IntrinsicElements['button'], state: { shortcut: string | null; status: string }) {
  return <button {...props} data-key={state.shortcut} data-answer={state.status} />
}

function Option(props: { value: string; disabled?: boolean }) {
  return (
    <Q.Choice value={props.value} disabled={props.disabled}>
      <Q.ChoiceInput render={ChoiceControl} />
      <Q.ChoiceLabel render={<strong />}>{props.value}</Q.ChoiceLabel>
      <Q.ChoiceShortcut />
    </Q.Choice>
  )
}

export default function Survey() {
  const result = createSignal('')
  const numbers = createSignal(false)
  return (
    <Q.Root
      aria-label="Project survey"
      shortcuts={numbers() ? 'numbers' : 'letters'}
      data-mode={numbers() ? 'numeric' : 'alphabetic'}
      items={[
        { name: 'team', required: true },
        { name: 'hidden', disabled: true },
        { name: 'tools' },
        { name: 'note' },
      ]}
      onSubmit={event => {
        event.preventDefault()
        result(JSON.stringify(Array.from(new FormData(event.currentTarget).entries())))
      }}
      onReset={() => result('')}
    >
      <Q.Progress render={Progress} />
      <Q.Item name="team">
        <Q.Title render={<legend class="custom-title" />}>Team</Q.Title>
        <Q.Description>Where do you work?</Q.Description>
        <Q.Choices>
          <Option value="Unavailable" disabled />
          <Option value="Design" />
          <Option value="Product" />
          <Q.Input aria-label="Other team" render={Note} />
        </Q.Choices>
        <Q.Error />
      </Q.Item>
      <Q.Item name="hidden"><Q.Title>Disabled item</Q.Title></Q.Item>
      <Q.Item name="tools" multiple>
        <Q.Title>Tools</Q.Title>
        <Option value="Editor" />
        <Option value="Shell" />
        <Q.Input aria-label="Other tool" />
        <Q.Error />
      </Q.Item>
      <Q.Item name="note">
        <Q.Title>Notes</Q.Title>
        <Q.Input aria-label="Additional notes" />
        <Q.Error />
      </Q.Item>
      <Q.Previous />
      <Q.Skip />
      <Q.Next render={Advance} />
      <Q.Submit />
      <button type="button" onClick={() => numbers(!numbers())}>Change shortcuts</button>
      <button type="reset">Reset</button>
      <output>{result()}</output>
    </Q.Root>
  )
}
