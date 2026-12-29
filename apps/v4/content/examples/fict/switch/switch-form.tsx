import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Field, FieldLabel } from '@/components/ui/field'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from '@/components/ui/form'

export default function SwitchFormExample() {
  let summary = $state('')
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = data.has('marketing_emails') ? 'Marketing and security' : 'Security only'
      summary = value
    }}>
      <FormField name="marketing_emails">
        <FormItem>
          <Field orientation="horizontal">
            <FormControl><Switch /></FormControl>
            <FormLabel>Marketing emails</FormLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch id="account-alerts" checked disabled />
            <FieldLabel for="account-alerts">Security emails</FieldLabel>
            <input type="hidden" name="security_emails" value="on" />
          </Field>
          <FormDescription>Security alerts are always enabled.</FormDescription>
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
