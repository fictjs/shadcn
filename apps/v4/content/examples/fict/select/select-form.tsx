import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'

export default function SelectFormExample() {
  let summary = $state('')
  let error = $state('')
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = String(data.get('email') ?? '')
      error = value ? '' : 'Choose an email address.'
      summary = value
    }}>
      <FormField name="email" error={error || undefined}>
        <FormItem>
          <FormLabel>Email</FormLabel>
          <Select name="email">
            <FormControl><SelectTrigger><SelectValue placeholder="Choose an address" /></SelectTrigger></FormControl>
            <SelectContent>
              <SelectItem value="hello@example.com">hello@example.com</SelectItem>
              <SelectItem value="support@example.com">support@example.com</SelectItem>
            </SelectContent>
          </Select>
          <FormDescription>Select the public email on your profile.</FormDescription>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
