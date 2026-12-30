import { maxLength, minLength, object, pipe, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

const schema = object({
  title: pipe(string(), minLength(5, 'Use at least 5 characters.'), maxLength(32, 'Limit the title to 32 characters.')),
  description: pipe(string(), minLength(20, 'Include at least 20 characters.'), maxLength(100, 'Limit the description to 100 characters.')),
})

export default function FormFormischDemoExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { title: '', description: '' },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Bug report</CardTitle>
        <CardDescription>Include the steps needed to reproduce the issue.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('title')}>
              <FieldLabel for="form-formisch-demo-title">Bug title</FieldLabel>
              <Input id="form-formisch-demo-title" name="title" aria-invalid={!!form.error('title')}
                aria-describedby={form.error('title') ? 'form-formisch-demo-title-error' : undefined}
                placeholder="Search closes unexpectedly" value={form.value('title')}
                onInput={event => form.setValue('title', event.currentTarget.value)} />
              <FieldError id="form-formisch-demo-title-error" errors={form.issues('title')} />
            </Field>
            <Field data-invalid={!!form.error('description')}>
              <FieldLabel for="form-formisch-demo-description">Description</FieldLabel>
              <Textarea id="form-formisch-demo-description" name="description" aria-invalid={!!form.error('description')}
                aria-describedby={form.error('description') ? 'form-formisch-demo-description-error' : undefined}
                rows={4} placeholder="Steps, expected result and actual result" value={form.value('description')}
                onInput={event => form.setValue('description', event.currentTarget.value)} />
              <FieldDescription>{form.value('description').length} / 100</FieldDescription>
              <FieldError id="form-formisch-demo-description-error" errors={form.issues('description')} />
            </Field>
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
