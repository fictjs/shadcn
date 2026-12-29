import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireControlledExample() {
  let current = $state('goal')
  function select(name: string) {
    current = name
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
      item={current}
      onItemChange={select}
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <div class="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" aria-pressed={current === 'goal'} onClick={() => select('goal')}>Task</Button>
        <Button type="button" variant="outline" size="sm" aria-pressed={current === 'approval'} onClick={() => select('approval')}>Review</Button>
      </div>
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
