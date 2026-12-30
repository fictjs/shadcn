import { array, email, maxLength, minLength, object, pipe, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { MinusIcon } from '@/lib/component-icons'

const schema = object({
  emails: pipe(array(object({ address: pipe(string(), email('Enter a valid email address.')) })), minLength(1, 'Add an address.'), maxLength(5, 'Use up to five addresses.')),
})

export default function FormFormischArrayExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { emails: [{ address: '' }, { address: '' }] },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Contact emails</CardTitle>
        <CardDescription>Add up to five individual email addresses.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <FieldSet data-invalid={!!form.error('emails')}
              aria-describedby={form.error('emails') ? 'form-formisch-array-emails-error' : undefined}>
              <FieldLegend variant="label">Email addresses</FieldLegend>
              {form.value('emails').map((row, index) => (
                <Field key={index} data-invalid={!!form.error(`emails[${index}].address`)}>
                  <FieldLabel for={'form-formisch-array-emails-' + index}>Email {index + 1}</FieldLabel>
                  <div class="flex items-center gap-2">
                    <Input type="email" id={'form-formisch-array-emails-' + index} value={row.address} autoComplete="email"
                      aria-invalid={!!form.error(`emails[${index}].address`)}
                      aria-describedby={form.error(`emails[${index}].address`) ? 'form-formisch-array-emails-error-' + index : undefined}
                      onInput={event => form.setValue(`emails[${index}].address`, event.currentTarget.value)} />
                    <Button type="button" variant="outline" aria-label={'Remove email ' + (index + 1)}
                      disabled={form.value('emails').length === 1}
                      onClick={() => form.setValue('emails', previous => previous.filter((_, i) => i !== index))}><MinusIcon class="size-4" /></Button>
                  </div>
                  <FieldError id={'form-formisch-array-emails-error-' + index} errors={form.issues(`emails[${index}].address`)} />
                </Field>
              ))}
              <FieldError id="form-formisch-array-emails-error" errors={form.issues('emails')} />
              <Button variant="outline" type="button" disabled={form.value('emails').length >= 5}
                onClick={() => form.setValue('emails', previous => [...previous, { address: '' }])}>Add email</Button>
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
