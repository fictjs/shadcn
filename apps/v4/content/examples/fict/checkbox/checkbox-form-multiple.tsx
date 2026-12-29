import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Form, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form'

export default function CheckboxFormMultipleExample() {
  let summary = $state('')
  let error = $state('')
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = data.getAll('items').join(', ')
      error = value ? '' : 'Choose at least one item.'
      summary = value
    }}>
      <FormField name="items" error={error || undefined}>
        <FormItem>
          <FieldSet>
            <FieldLegend>Sidebar</FieldLegend>
            <FormDescription>Choose at least one item to show.</FormDescription>
            {['Recents', 'Favorites', 'Applications', 'Downloads'].map(item => (
              <Field key={item} orientation="horizontal">
                <Checkbox name="items" id={'sidebar-' + item} value={item} />
                <FieldLabel for={'sidebar-' + item}>{item}</FieldLabel>
              </Field>
            ))}
          </FieldSet>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
