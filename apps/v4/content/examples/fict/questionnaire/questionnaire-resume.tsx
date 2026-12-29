import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireResumeExample() {
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'goal', required: true }, { name: 'verification', required: true }, { name: 'note' }]}
      defaultItem="verification"
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <QuestionnaireProgress />
      <QuestionnaireItem name="goal" required>
        <QuestionnaireTitle>Task</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Fix">Fix</QuestionnaireChoice>
          <QuestionnaireChoice value="Feature" defaultChecked>Feature</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="verification" multiple required>
        <QuestionnaireTitle>Choose the verification steps</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Build" defaultChecked>Build</QuestionnaireChoice>
          <QuestionnaireChoice value="Type check">Type check</QuestionnaireChoice>
          <QuestionnaireChoice value="Browser tests">Browser tests</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="note">
        <QuestionnaireTitle>Release notes</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Release notes" defaultValue="Update the guide" />
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <Button type="reset" variant="outline" size="sm">Restore draft</Button>
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
