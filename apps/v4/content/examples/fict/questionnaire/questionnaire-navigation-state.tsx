import { type JSX, $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

function Next(props: JSX.IntrinsicElements['button'], state: { status: string }) {
  return <button {...props} disabled={state.status !== 'answered'}>Continue</button>
}

export default function QuestionnaireNavigationStateExample() {
  let current = $state('goal')
  let taskStatus = $state('unanswered')
  let noteStatus = $state('unanswered')
  function select(name: string) { current = name }
  function goalChanged(status: string) { taskStatus = status }
  function noteChanged(status: string) { noteStatus = status }
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Questionnaire
      class="max-w-md rounded-xl border p-5"
      items={[{ name: 'goal', required: true }, { name: 'note' }]}
      item={current}
      onItemChange={select}
      onSubmit={finish}
      onReset={() => { submitted = '' }}
    >
      <nav aria-label="Question status" class="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => select('goal')} aria-pressed={current === 'goal'}>
          Task · {taskStatus}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => select('note')} aria-pressed={current === 'note'}>
          Note · {noteStatus}
        </Button>
      </nav>
      <QuestionnaireProgress />
      <QuestionnaireItem name="goal" onStatusChange={goalChanged} required>
        <QuestionnaireTitle>What are you working on?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="New feature">New feature</QuestionnaireChoice>
          <QuestionnaireChoice value="Bug fix">Bug fix</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name="note" onStatusChange={noteChanged}>
        <QuestionnaireTitle>Add a note</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Note" placeholder="Anything else?" />
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext render={Next} />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
      <output aria-live="polite">{submitted}</output>
    </Questionnaire>
  )
}
