import { maxLength, minLength, object, pipe, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

const schema = object({
  about: pipe(string(), minLength(10, 'Write at least 10 characters.'), maxLength(200, 'Keep your bio under 200 characters.')),
})

export default function FormFormischTextareaExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { about: '' },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Personalization</CardTitle>
        <CardDescription>Tell teammates a little about yourself.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('about')}>
              <FieldLabel for="form-formisch-textarea-about">About you</FieldLabel>
              <Textarea id="form-formisch-textarea-about" name="about" aria-invalid={!!form.error('about')}
                aria-describedby={form.error('about') ? 'form-formisch-textarea-about-error' : undefined}
                rows={4} placeholder="What are you working on?" value={form.value('about')}
                onInput={event => form.setValue('about', event.currentTarget.value)} />
              <FieldDescription>{form.value('about').length} / 200</FieldDescription>
              <FieldError id="form-formisch-textarea-about-error" errors={form.issues('about')} />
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
