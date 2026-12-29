import { $state } from 'fict'
import {
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription,
  QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput,
  QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress,
  QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle,
} from '@/components/ui/questionnaire'

export default function QuestionnaireDemo() {
  let result = $state('')
  return (
    <Questionnaire
      class="max-w-md rounded-xl border bg-card p-5"
      items={[{ name: 'goal', required: true }, { name: 'details' }]}
      shortcuts="letters"
      onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        result = 'Selected ' + data.get('goal') + (data.get('details') ? ' · ' + data.get('details') : '')
      }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="goal">
        <QuestionnaireTitle>What would you like to build?</QuestionnaireTitle>
        <QuestionnaireDescription>Choose a starting point for your project.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Dashboard">
            Dashboard
            <QuestionnaireChoiceDescription>Explore metrics and recent activity.</QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="Inbox">Inbox</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="details">
        <QuestionnaireTitle>Anything else?</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Details" placeholder="Optional details" />
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{result}</output>
    </Questionnaire>
  )
}
