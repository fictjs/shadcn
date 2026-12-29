import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from '@/components/ui/form'

export default function CheckboxFormSingleExample() {
  let summary = $state('')
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = data.has('mobile') ? 'Separate settings' : 'Shared settings'
      summary = value
    }}>
      <FormField name="mobile">
        <FormItem>
          <div class="flex items-start gap-3">
            <FormControl><Checkbox /></FormControl>
            <FormLabel>Use separate mobile settings</FormLabel>
          </div>
          <FormDescription>Keep mobile preferences independent from this device.</FormDescription>
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
