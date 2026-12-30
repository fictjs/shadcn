import { z } from 'zod'
import { useFormAction } from '@/lib/hooks/use-form-action'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const schema = z.object({
  title: z.string().min(5, 'Use at least 5 characters.').max(32, 'Limit the title to 32 characters.'),
  description: z.string().min(20, 'Include at least 20 characters.').max(100, 'Limit the description to 100 characters.'),
})

type Result = {
  errors: Partial<Record<keyof z.input<typeof schema>, string[]>>
  summary: string
}

async function validate(previous: Result, data: FormData, signal: AbortSignal): Promise<Result> {
  const input = { title: data.get('title'), description: data.get('description') }
  const result = await schema.safeParseAsync(input)
  if (signal.aborted) return previous
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, summary: '' }
  return { errors: {}, summary: result.data.title }
}

export default function FormNextDemoExample() {
  const action = useFormAction<Result>(validate, { errors: {}, summary: '' })
  const errors = () => action.state().errors
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Bug report</CardTitle>
        <CardDescription>Include the steps needed to reproduce the issue.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5" onSubmit={event => { void action.submit(event) }} onReset={action.reset}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors().title}>
              <FieldLabel for="issue-title">Bug title</FieldLabel>
              <Input name="title" id="issue-title" aria-invalid={!!errors().title}
                aria-describedby={errors().title ? 'title-error' : undefined} />
              <FieldError id="title-error">{errors().title?.[0]}</FieldError>
            </Field>
            <Field data-invalid={!!errors().description}>
              <FieldLabel for="issue-description">Description</FieldLabel>
              <Textarea name="description" id="issue-description" rows={4} aria-invalid={!!errors().description}
                aria-describedby={errors().description ? 'description-error' : undefined} />
              <FieldError id="description-error">{errors().description?.[0]}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2">
          <Button type="reset" variant="outline">Reset</Button>
          <Button type="submit" disabled={action.pending()}>{action.pending() ? 'Checking…' : 'Submit'}</Button>
          <output>{action.error() ? 'Try again' : action.state().summary}</output>
        </CardFooter>
      </form>
    </Card>
  )
}
