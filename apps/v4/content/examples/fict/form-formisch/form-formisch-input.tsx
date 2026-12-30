import { maxLength, minLength, object, pipe, regex, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

const schema = object({
  username: pipe(string(), minLength(3, 'Use at least 3 characters.'), maxLength(10, 'Use at most 10 characters.'), regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers or underscores.')),
})

export default function FormFormischInputExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { username: '' },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Profile settings</CardTitle>
        <CardDescription>Pick a public username.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('username')}>
              <FieldLabel for="form-formisch-input-username">Username</FieldLabel>
              <Input id="form-formisch-input-username" name="username" aria-invalid={!!form.error('username')}
                aria-describedby={form.error('username') ? 'form-formisch-input-username-error' : undefined}
                autoComplete="username" placeholder="alex_7" value={form.value('username')}
                onInput={event => form.setValue('username', event.currentTarget.value)} />
              <FieldError id="form-formisch-input-username-error" errors={form.issues('username')} />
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
