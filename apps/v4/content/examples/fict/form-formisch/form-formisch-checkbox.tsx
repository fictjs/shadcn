import { array, boolean, minLength, object, picklist, pipe, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'

const schema = object({
  responses: boolean(),
  tasks: pipe(array(picklist(['assigned', 'completed', 'due'])), minLength(1, 'Select at least one task event.')),
})

export default function FormFormischCheckboxExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { responses: true, tasks: [] },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose which messages you want to receive.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('responses')}>
              <div class="flex items-center gap-3">
                <Checkbox id="form-formisch-checkbox-responses" name="responses" aria-invalid={!!form.error('responses')}
                  aria-describedby={form.error('responses') ? 'form-formisch-checkbox-responses-error' : undefined} checked={form.value('responses')}
                  onCheckedChange={next => form.setValue('responses', next === true)} />
                <FieldLabel for="form-formisch-checkbox-responses">Responses to my posts</FieldLabel>
              </div>
              <FieldError id="form-formisch-checkbox-responses-error" errors={form.issues('responses')} />
            </Field>
            <FieldSet data-invalid={!!form.error('tasks')}
              aria-describedby={form.error('tasks') ? 'form-formisch-checkbox-tasks-error' : undefined}>
              <FieldLegend variant="label">Task notifications</FieldLegend>
              {([{ id: 'assigned', label: 'Assigned to me' }, { id: 'completed', label: 'Completed' }, { id: 'due', label: 'Due soon' }] as const).map(option => (
                <Field key={option.id} orientation="horizontal">
                  <Checkbox id={'form-formisch-checkbox-tasks-' + option.id} name="tasks" value={option.id}
                    checked={form.value('tasks').includes(option.id)}
                    onCheckedChange={checked => form.setValue('tasks', old =>
                      checked === true ? [...old, option.id] : old.filter(id => id !== option.id)
                    )} />
                  <FieldLabel for={'form-formisch-checkbox-tasks-' + option.id}>{option.label}</FieldLabel>
                </Field>
              ))}
              <FieldError id="form-formisch-checkbox-tasks-error" errors={form.issues('tasks')} />
            </FieldSet>
          </FieldGroup>
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2">
          <Button type="reset" variant="outline">Reset</Button>
          <Button type="submit" disabled={form.submitting()}>Submit</Button>
          <output class="text-sm text-muted-foreground">{form.submitted() ? 'Form validated' : ''}</output>
        </CardFooter>
      </form>
    </Card>
  )
}
