import { check, object, pipe, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'

const schema = object({
  plan: pipe(string(), check(value => ['basic', 'pro'].includes(value), 'Choose a plan.')),
})

export default function FormFormischRadiogroupExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { plan: '' },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription plan</CardTitle>
        <CardDescription>Select the plan that fits your team.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <FieldSet data-invalid={!!form.error('plan')}>
              <FieldLegend variant="label">Plan</FieldLegend>
              <RadioGroup id="form-formisch-radiogroup-plan" name="plan" aria-invalid={!!form.error('plan')}
                aria-describedby={form.error('plan') ? 'form-formisch-radiogroup-plan-error' : undefined} aria-label="Plan" value={form.value('plan')}
                onValueChange={(next: string) => form.setValue('plan', next)}>
                <Field orientation="horizontal">
                  <RadioGroupItem id="form-formisch-radiogroup-plan-basic" value="basic" />
                  <FieldLabel for="form-formisch-radiogroup-plan-basic">Basic</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <RadioGroupItem id="form-formisch-radiogroup-plan-pro" value="pro" />
                  <FieldLabel for="form-formisch-radiogroup-plan-pro">Pro</FieldLabel>
                </Field>
              </RadioGroup>
              <FieldError id="form-formisch-radiogroup-plan-error" errors={form.issues('plan')} />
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
