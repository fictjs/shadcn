import { $state } from 'fict'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireSkipExample() {
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'goal', required: true }, { name: 'note' }, { name: 'approval', required: true }]}
      defaultItem="goal"
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="goal" required>
        <QuestionnaireTitle>What are you working on?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="New feature">New feature</QuestionnaireChoice>
          <QuestionnaireChoice value="Bug fix">Bug fix</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="note">
        <QuestionnaireTitle>Add a note</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Note" placeholder="Anything else?" />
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
        <QuestionnaireSkip />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
