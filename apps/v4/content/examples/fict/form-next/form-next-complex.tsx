import { z } from 'zod'
import { useFormAction } from '@/lib/hooks/use-form-action'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

const schema = z.object({
  plan: z.string().refine(value => ['basic', 'pro'].includes(value), 'Choose a plan.'),
  billingPeriod: z.string().min(1, 'Select a billing period.'),
  addons: z.array(z.enum(['storage', 'support', 'reports', 'history'])).min(1, 'Select at least one add-on.').max(3, 'Select up to three add-ons.'),
  emailNotifications: z.boolean(),
})

type Result = {
  errors: Partial<Record<keyof z.input<typeof schema>, string[]>>
  summary: string
}

async function validate(previous: Result, data: FormData, signal: AbortSignal): Promise<Result> {
  const input = {
    plan: data.get('plan') ?? '',
    billingPeriod: data.get('billingPeriod') ?? '',
    addons: data.getAll('addons'),
    emailNotifications: data.has('emailNotifications'),
  }
  const result = await schema.safeParseAsync(input)
  if (signal.aborted) return previous
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, summary: '' }
  return { errors: {}, summary: result.data.plan + ' · ' + result.data.billingPeriod + ' · ' + result.data.addons.join(', ') + (result.data.emailNotifications ? ' · email' : '') }
}

export default function FormNextComplexExample() {
  const action = useFormAction<Result>(validate, { errors: {}, summary: '' })
  const errors = () => action.state().errors
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription details</CardTitle>
        <CardDescription>Choose a plan, billing period and add-ons.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5" onSubmit={event => { void action.submit(event) }} onReset={action.reset}>
        <CardContent>
          <FieldGroup>
            <FieldSet data-invalid={!!errors().plan}
              aria-describedby={errors().plan ? 'plan-error' : undefined}>
              <FieldLegend>Subscription plan</FieldLegend>
              <RadioGroup name="plan" aria-label="Plan">
                {['Basic', 'Pro'].map(plan => (
                  <Field key={plan} orientation="horizontal">
                    <RadioGroupItem id={'action-' + plan} value={plan.toLowerCase()} />
                    <FieldLabel for={'action-' + plan}>{plan}</FieldLabel>
                  </Field>
                ))}
              </RadioGroup>
              <FieldError id="plan-error">{errors().plan?.[0]}</FieldError>
            </FieldSet>
            <Field data-invalid={!!errors().billingPeriod}>
              <FieldLabel for="action-period">Billing period</FieldLabel>
              <Select name="billingPeriod">
                <SelectTrigger id="action-period" aria-invalid={!!errors().billingPeriod}
                  aria-describedby={errors().billingPeriod ? 'period-error' : undefined}>
                  <SelectValue placeholder="Choose a period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <FieldError id="period-error">{errors().billingPeriod?.[0]}</FieldError>
            </Field>
            <FieldSet data-invalid={!!errors().addons}
              aria-describedby={errors().addons ? 'addon-error' : undefined}>
              <FieldLegend>Add-ons</FieldLegend>
              {['Storage', 'Support', 'Reports', 'History'].map(addon => (
                <Field key={addon} orientation="horizontal">
                  <Checkbox name="addons" id={'action-' + addon} value={addon.toLowerCase()} />
                  <FieldLabel for={'action-' + addon}>{addon}</FieldLabel>
                </Field>
              ))}
              <FieldError id="addon-error">{errors().addons?.[0]}</FieldError>
            </FieldSet>
            <Field orientation="horizontal">
              <Switch name="emailNotifications" id="action-notify" />
              <FieldLabel for="action-notify">Email receipts</FieldLabel>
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
