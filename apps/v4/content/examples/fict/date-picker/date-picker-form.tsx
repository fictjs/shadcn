import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'

export default function DatePickerFormExample() {
  let summary = $state('')
  let error = $state('')
  const today = new Date()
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
          <FormLabel>Date of birth</FormLabel>
          <FormControl>
            <DatePicker calendarProps={{ captionLayout: 'dropdown', fromYear: 1900, toYear: today.getFullYear(), disabled: { after: today } }} />
          </FormControl>
          <FormDescription>Choose a date up to today.</FormDescription>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
