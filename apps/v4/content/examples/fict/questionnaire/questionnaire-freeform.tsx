import { $state } from 'fict'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireFreeformExample() {
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'approach', required: true }]}
      shortcuts="letters"
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="approach" required>
        <QuestionnaireTitle>How should we roll this out?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose an approach or enter your own.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Incrementally">Incrementally</QuestionnaireChoice>
          <QuestionnaireChoice value="All at once">All at once</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireInput aria-label="Other approach" placeholder="Other approach" />
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
