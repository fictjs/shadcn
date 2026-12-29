import { $state } from 'fict'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireValidationExample() {
  let name = $state('')
  const invalid = () => name !== '' && !/^(feature|fix)\/[a-z0-9-]+$/.test(name)
  function change(event: Event) {
    name = (event.currentTarget as HTMLInputElement).value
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
      items={[{ name: 'branch', required: true }, { name: 'approval', required: true }]}
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="branch" required invalid={invalid}>
        <QuestionnaireTitle>Choose a branch name</QuestionnaireTitle>
        <QuestionnaireDescription>Use a feature/ or fix/ prefix.</QuestionnaireDescription>
        <QuestionnaireInput aria-label="Branch name" placeholder="feature/sidebar" onInput={change} />
        <QuestionnaireError>Enter a valid branch, such as fix/header.</QuestionnaireError>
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
