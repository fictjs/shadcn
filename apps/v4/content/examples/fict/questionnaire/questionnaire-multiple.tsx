import { $state } from 'fict'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireMultipleExample() {
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'scope', required: true }]}
      shortcuts="letters"
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="scope" multiple required>
        <QuestionnaireTitle>Which files should we review?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose one or more areas.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Source">Source</QuestionnaireChoice>
          <QuestionnaireChoice value="Tests">Tests</QuestionnaireChoice>
          <QuestionnaireChoice value="Documentation">Documentation</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireInput aria-label="Other files" placeholder="Add another area" />
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
