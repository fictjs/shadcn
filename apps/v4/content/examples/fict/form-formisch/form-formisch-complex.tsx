import { array, boolean, check, maxLength, minLength, nonEmpty, object, picklist, pipe, string, type InferInput } from 'valibot'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'

const schema = object({
  plan: pipe(string(), check(value => ['basic', 'pro'].includes(value), 'Choose a plan.')),
  billingPeriod: pipe(string(), nonEmpty('Select a billing period.')),
  addons: pipe(array(picklist(['storage', 'support', 'reports', 'history'])), minLength(1, 'Select at least one add-on.'), maxLength(3, 'Select up to three add-ons.')),
  emailNotifications: boolean(),
})

export default function FormFormischComplexExample() {
  const form = useForm<InferInput<typeof schema>>({
    defaultValues: { plan: '', billingPeriod: '', addons: [], emailNotifications: true },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription details</CardTitle>
        <CardDescription>Choose a plan, billing period and add-ons.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <FieldSet data-invalid={!!form.error('plan')}>
              <FieldLegend variant="label">Plan</FieldLegend>
              <RadioGroup id="form-formisch-complex-plan" name="plan" aria-invalid={!!form.error('plan')}
                aria-describedby={form.error('plan') ? 'form-formisch-complex-plan-error' : undefined} aria-label="Plan" value={form.value('plan')}
                onValueChange={(next: string) => form.setValue('plan', next)}>
                <Field orientation="horizontal">
                  <RadioGroupItem id="form-formisch-complex-plan-basic" value="basic" />
                  <FieldLabel for="form-formisch-complex-plan-basic">Basic</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <RadioGroupItem id="form-formisch-complex-plan-pro" value="pro" />
                  <FieldLabel for="form-formisch-complex-plan-pro">Pro</FieldLabel>
                </Field>
              </RadioGroup>
              <FieldError id="form-formisch-complex-plan-error" errors={form.issues('plan')} />
            </FieldSet>
            <Field data-invalid={!!form.error('billingPeriod')}>
              <FieldLabel for="form-formisch-complex-billingPeriod">Billing period</FieldLabel>
              <Select name="billingPeriod" value={form.value('billingPeriod')} onValueChange={next => form.setValue('billingPeriod', next)}>
                <SelectTrigger id="form-formisch-complex-billingPeriod" aria-invalid={!!form.error('billingPeriod')}
                  aria-describedby={form.error('billingPeriod') ? 'form-formisch-complex-billingPeriod-error' : undefined}><SelectValue placeholder="Choose an option" /></SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="month">Monthly</SelectItem>
                  <SelectItem value="year">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <FieldError id="form-formisch-complex-billingPeriod-error" errors={form.issues('billingPeriod')} />
            </Field>
            <FieldSet data-invalid={!!form.error('addons')}
              aria-describedby={form.error('addons') ? 'form-formisch-complex-addons-error' : undefined}>
              <FieldLegend variant="label">Add-ons</FieldLegend>
              {([{ id: 'storage', label: 'Extra storage' }, { id: 'support', label: 'Priority support' }, { id: 'reports', label: 'Advanced reports' }, { id: 'history', label: 'Version history' }] as const).map(option => (
                <Field key={option.id} orientation="horizontal">
                  <Checkbox id={'form-formisch-complex-addons-' + option.id} name="addons" value={option.id}
                    checked={form.value('addons').includes(option.id)}
                    onCheckedChange={checked => form.setValue('addons', old =>
                      checked === true ? [...old, option.id] : old.filter(id => id !== option.id)
                    )} />
                  <FieldLabel for={'form-formisch-complex-addons-' + option.id}>{option.label}</FieldLabel>
                </Field>
              ))}
              <FieldError id="form-formisch-complex-addons-error" errors={form.issues('addons')} />
            </FieldSet>
            <Field data-invalid={!!form.error('emailNotifications')}>
              <div class="flex items-center gap-3">
                <Switch id="form-formisch-complex-emailNotifications" name="emailNotifications" aria-invalid={!!form.error('emailNotifications')}
                  aria-describedby={form.error('emailNotifications') ? 'form-formisch-complex-emailNotifications-error' : undefined} checked={form.value('emailNotifications')}
                  onCheckedChange={next => form.setValue('emailNotifications', next === true)} />
                <FieldLabel for="form-formisch-complex-emailNotifications">Email receipts</FieldLabel>
              </div>
              <FieldError id="form-formisch-complex-emailNotifications-error" errors={form.issues('emailNotifications')} />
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
