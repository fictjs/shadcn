import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { FieldSet, FieldLegend } from '@/components/ui/field'
import { Form, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form'

export default function CalendarFormExample() {
  let summary = $state('')
  let error = $state('')
  const today = new Date()
  let date = $state<Date | undefined>(undefined)
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = String(data.get('dob') ?? '')
      error = value ? '' : 'A date of birth is required.'
      summary = value
    }}>
      <FormField name="dob" error={error || undefined}>
        <FormItem>
          <FieldSet>
            <FieldLegend>Date of birth</FieldLegend>
            <Calendar mode="single" captionLayout="dropdown" fromYear={1900} toYear={today.getFullYear()}
              disabled={{ after: today }} selected={date} onSelect={next => { date = next }} class="rounded-md border" />
            <input type="hidden" name="dob" value={date ? date.toLocaleDateString('en-CA') : ''} />
          </FieldSet>
          <FormDescription>Choose a date up to today.</FormDescription>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
