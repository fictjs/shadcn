import { $state } from 'fict'
import {
  Questionnaire, QuestionnaireItem, QuestionnaireTitle, QuestionnaireChoice, QuestionnaireInput,
} from '@/components/ui/questionnaire'

export default function Draft() {
  let cancel = $state(false)
  return (
    <Questionnaire items={[{ name: 'draft' }]} onReset={event => { if (cancel) event.preventDefault() }}>
      <QuestionnaireItem name="draft" multiple>
        <QuestionnaireTitle>Saved preferences</QuestionnaireTitle>
        <QuestionnaireChoice value="Saved" defaultChecked>Saved</QuestionnaireChoice>
        <QuestionnaireChoice value="New">New</QuestionnaireChoice>
        <QuestionnaireInput defaultValue="Original" aria-label="Note" />
      </QuestionnaireItem>
      <button type="button" onClick={() => { cancel = !cancel }}>Toggle cancellation</button>
      <button type="reset">Restore</button>
    </Questionnaire>
  )
}
