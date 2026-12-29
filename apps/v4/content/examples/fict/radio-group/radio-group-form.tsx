import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form'

export default function RadioGroupFormExample() {
  let summary = $state('')
  let error = $state('')
  const choices = [
    { value: 'all', label: 'All new messages' },
    { value: 'mentions', label: 'Direct messages and mentions' },
    { value: 'none', label: 'Nothing' },
  ]
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = String(data.get('type') ?? '')
      error = value ? '' : 'Choose an option before continuing.'
      summary = value
    }}>
      <FormField name="type" error={error || undefined}>
        <FormItem>
          <FieldSet>
            <FieldLegend>Notify me about</FieldLegend>
            <RadioGroup name="type" aria-label="Notify me about">
              {choices.map(choice => (
                <Field key={choice.value} orientation="horizontal">
                  <RadioGroupItem id={'notification-' + choice.value} value={choice.value} />
                  <FieldLabel for={'notification-' + choice.value}>{choice.label}</FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
