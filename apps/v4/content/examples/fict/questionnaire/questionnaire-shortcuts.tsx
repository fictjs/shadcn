import { $state } from 'fict'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireShortcutsExample() {
  let mode = $state<'letters' | 'numbers' | undefined>('letters')
  function change(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    mode = value === 'letters' || value === 'numbers' ? value : undefined
  }
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'goal', required: true }, { name: 'approval', required: true }]}
      shortcuts={mode}
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <NativeSelect aria-label="Shortcut mode" onChange={change}>
        <NativeSelectOption value="letters">Letters</NativeSelectOption>
        <NativeSelectOption value="numbers">Numbers</NativeSelectOption>
        <NativeSelectOption value="none">No shortcuts</NativeSelectOption>
      </NativeSelect>
      <QuestionnaireProgress />
      <QuestionnaireItem name="goal" required>
        <QuestionnaireTitle>What are you working on?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="New feature">New feature</QuestionnaireChoice>
          <QuestionnaireChoice value="Bug fix">Bug fix</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="approval" required>
        <QuestionnaireTitle>How should changes be reviewed?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Every step">Every step</QuestionnaireChoice>
          <QuestionnaireChoice value="Final review">Final review</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
