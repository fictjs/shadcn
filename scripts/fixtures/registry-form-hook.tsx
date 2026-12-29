import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const schema = z.object({ email: z.email('Please enter a valid address') })

export default function FormHookFixture() {
  const form = useForm({
    defaultValues: { email: '' },
    schema,
    onSubmit: async ({ value }) => {
      if (value.email === 'taken@example.org') throw new Error('Already in use')
    },
  })
  return (
    <form onSubmit={event => { void form.submit(event) }} onReset={event => { event.preventDefault(); form.reset() }}>
      <Field data-invalid={!!form.error('email')}>
        <FieldLabel for="email-field">Email</FieldLabel>
        <Input id="email-field" value={form.value('email')} aria-invalid={!!form.error('email')}
          onInput={event => form.setValue('email', event.currentTarget.value)} />
        <FieldError errors={form.issues('email')} />
      </Field>
      <Button type="submit" disabled={form.submitting()}>Save</Button>
      <Button type="reset">Reset</Button>
      <output>{form.submitted() ? form.value('email') : form.failure() ? 'Already in use' : ''}</output>
    </form>
  )
}
