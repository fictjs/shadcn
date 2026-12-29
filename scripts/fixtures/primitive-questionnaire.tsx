import { createSignal } from 'fict/advanced'
import { Questionnaire as Q } from '@fictjs/shadcn-primitives/questionnaire'

function Option(props: { value: string; disabled?: boolean }) {
  return (
    <Q.Choice value={props.value} disabled={props.disabled}>
      <Q.ChoiceInput />
      <Q.ChoiceLabel>{props.value}</Q.ChoiceLabel>
      <Q.ChoiceShortcut />
    </Q.Choice>
  )
}

export default function Survey() {
  const result = createSignal('')
  return (
    <Q.Root
      aria-label="Project survey"
      shortcuts="letters"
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
      <Q.Progress />
      <Q.Item name="team">
        <Q.Title>Team</Q.Title>
        <Q.Description>Where do you work?</Q.Description>
        <Q.Choices>
          <Option value="Unavailable" disabled />
          <Option value="Design" />
          <Option value="Product" />
          <Q.Input aria-label="Other team" />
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
      <Q.Next />
      <Q.Submit />
      <button type="reset">Reset</button>
      <output>{result()}</output>
    </Q.Root>
  )
}
