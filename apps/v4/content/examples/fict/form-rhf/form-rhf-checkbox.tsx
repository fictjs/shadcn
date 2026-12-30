import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  responses: z.boolean(),
  tasks: z.array(z.enum(['assigned', 'completed', 'due'])).min(1, 'Select at least one task event.'),
})
type Values = z.input<typeof schema>

const choices = [
  { id: 'assigned', title: 'Assigned to me' },
  { id: 'completed', title: 'Completed' },
  { id: 'due', title: 'Due soon' },
] as const

export default function FormRhfCheckboxExample() {
  const form = useForm<Values>({
    defaultValues: { responses: true, tasks: [] },
    schema,
  })

  function renderResponses({ field }: FormRenderProps<Values['responses']>) {
    return (
      <FormItem>
        <div class="flex items-center gap-3">
          <FormControl><Checkbox checked={field.value} onCheckedChange={next => field.onChange(next === true)} /></FormControl>
          <FormLabel>Responses to my posts</FormLabel>
        </div>
        <FormMessage role="alert" />
      </FormItem>
    )
  }

  function renderTasks({ field, fieldState }: FormRenderProps<Values['tasks']>) {
    return (
      <FormItem>
        <fieldset class="grid gap-3" aria-invalid={!!field.error}
          aria-describedby={field.error ? fieldState.formMessageId : undefined}>
          <legend class="mb-2 text-sm font-medium">Task notifications</legend>
          {choices.map(choice => (
            <div key={choice.id} class="flex items-center gap-2">
              <Checkbox name={field.name} value={choice.id} id={field.id + choice.id}
                checked={field.value.includes(choice.id)} onCheckedChange={next => field.onChange(old =>
                  next === true ? [...old, choice.id] : old.filter(id => id !== choice.id)
                )} />
              <Label for={field.id + choice.id}>{choice.title}</Label>
            </div>
          ))}
        </fieldset>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose which messages you want to receive.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('responses')} render={renderResponses} />
          <FormField control={form.control('tasks')} render={renderTasks} />
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2">
          <Button type="reset" variant="outline">Reset</Button>
          <Button type="submit" disabled={form.submitting()}>Submit</Button>
          <output class="text-sm text-muted-foreground">{form.submitted() ? 'Form validated' : ''}</output>
        </CardFooter>
      </Form>
    </Card>
  )
}
