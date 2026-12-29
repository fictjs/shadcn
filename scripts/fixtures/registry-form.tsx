import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, useFormField } from '@/components/ui/form'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'

function State() {
  const state = useFormField()
  return <output data-id={state.formItemId}>{state.name} {state.invalid ? 'invalid' : 'valid'}</output>
}

export default function FormTest() {
  return (
    <Form onSubmit={event => event.preventDefault()}>
      <FormField name="email">
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl type="email" required />
          <FormDescription>Work email</FormDescription>
          <FormMessage match="valueMissing">Enter an email</FormMessage>
          <State />
        </FormItem>
      </FormField>
      <FormField name="team" error="Already taken">
        <FormItem>
          <FormLabel>Team</FormLabel>
          <FormControl><Input /></FormControl>
          <FormDescription>Public name</FormDescription>
          <FormMessage />
          <State />
        </FormItem>
      </FormField>
      <FormField name="alerts">
        <FormLabel>Alerts</FormLabel>
        <FormControl class="outline-offset-2"><Checkbox class="rounded-lg" /></FormControl>
      </FormField>
      <FormField name="updates">
        <FormLabel>Updates</FormLabel>
        <FormControl><Switch /></FormControl>
      </FormField>
      <button type="submit">Save</button>
    </Form>
  )
}
