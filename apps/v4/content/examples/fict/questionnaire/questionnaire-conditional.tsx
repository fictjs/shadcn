import { $state } from 'fict'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireConditionalExample() {
  let runtime = $state('Local')
  const steps = () => [
    { name: 'runtime', required: true },
    { name: 'environment', required: true, disabled: runtime !== 'Cloud' },
    { name: 'approval', required: true },
  ]
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={steps}
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="runtime" required>
        <QuestionnaireTitle>Where will the app run?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Local" checked={runtime === 'Local'} onChange={() => { runtime = 'Local' }}>Local</QuestionnaireChoice>
          <QuestionnaireChoice value="Cloud" checked={runtime === 'Cloud'} onChange={() => { runtime = 'Cloud' }}>Cloud</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="environment" required disabled={runtime !== 'Cloud'}>
        <QuestionnaireTitle>Choose a cloud environment</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Staging">Staging</QuestionnaireChoice>
          <QuestionnaireChoice value="Production">Production</QuestionnaireChoice>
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
