import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

const schema = z.object({
  twoFactor: z.boolean().refine(enabled => enabled, 'Enable two-factor authentication to continue.'),
})

export default function FormTanstackSwitchExample() {
  const form = useForm<z.input<typeof schema>>({
    defaultValues: { twoFactor: false },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Security settings</CardTitle>
        <CardDescription>Choose whether to require a second sign-in step.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('twoFactor')}>
              <div class="flex items-center gap-3">
                <Switch id="form-tanstack-switch-twoFactor" name="twoFactor" aria-invalid={!!form.error('twoFactor')}
                  aria-describedby={form.error('twoFactor') ? 'form-tanstack-switch-twoFactor-error' : undefined} checked={form.value('twoFactor')}
                  onCheckedChange={next => form.setValue('twoFactor', next === true)} />
                <FieldLabel for="form-tanstack-switch-twoFactor">Two-factor authentication</FieldLabel>
              </div>
              <FieldError id="form-tanstack-switch-twoFactor-error" errors={form.issues('twoFactor')} />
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
