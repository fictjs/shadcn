import { $state } from 'fict'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireCardExample() {
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Project brief</CardTitle>
        <CardDescription>Tell us about the work and how to review it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Questionnaire
          class="w-full"
          items={[{ name: 'goal', required: true }, { name: 'approval', required: true }]}
          shortcuts="numbers"
          onSubmit={finish}
          onReset={() => { submitted = '' }}
        >
          <QuestionnaireProgress />
          <QuestionnaireItem name="goal" required>
            <QuestionnaireTitle render={<CardTitle />}>What are you working on?</QuestionnaireTitle>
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
      </CardContent>
    </Card>
  )
}
