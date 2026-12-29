import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'

export default function RadioFieldsExample() {
  const plans = [
    { id: 'free', name: 'Free', features: 'One personal workspace' },
    { id: 'pro', name: 'Pro', features: 'Unlimited workspaces and team sharing' },
  ]
  return (
    <FieldSet class="w-full max-w-sm">
      <FieldLegend>Subscription plan</FieldLegend>
      <RadioGroup defaultValue="free" aria-label="Subscription plan">
        {plans.map(plan => (
          <Field key={plan.id} orientation="horizontal">
            <RadioGroupItem id={'billing-' + plan.id} value={plan.id} aria-describedby={plan.id + '-details'} />
            <FieldContent>
              <FieldLabel for={'billing-' + plan.id}>{plan.name}</FieldLabel>
              <FieldDescription id={plan.id + '-details'}>{plan.features}</FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  )
}
