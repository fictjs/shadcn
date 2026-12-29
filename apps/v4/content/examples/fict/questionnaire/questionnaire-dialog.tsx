import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireError, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire'

export default function QuestionnaireDialogExample() {
  let open = $state(false)
  function setOpen(value: boolean) {
    open = value
  }
  let submitted = $state('')
  function finish(event: SubmitEvent) {
    event.preventDefault()
    const data = new FormData(event.currentTarget as HTMLFormElement)
    submitted = Array.from(data.values()).join(' · ') || 'Skipped'
    open = false
  }
  return (
    <div class="grid gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button>Prepare brief</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Project brief</DialogTitle>
            <DialogDescription>Answer two questions and save your preferences.</DialogDescription>
          </DialogHeader>
          <Questionnaire
            class="w-full"
            items={[{ name: 'goal', required: true }, { name: 'approval', required: true }]}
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
          </Questionnaire>
        </DialogContent>
      </Dialog>
      <output aria-live="polite">{submitted}</output>
    </div>
  )
}
