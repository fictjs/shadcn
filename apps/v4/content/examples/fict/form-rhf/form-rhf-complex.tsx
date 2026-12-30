import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  plan: z.string().refine(value => ['basic', 'pro'].includes(value), 'Choose a plan.'),
  billingPeriod: z.string().min(1, 'Select a billing period.'),
  addons: z.array(z.enum(['storage', 'support', 'reports', 'history'])).min(1, 'Select at least one add-on.').max(3, 'Select up to three add-ons.'),
  emailNotifications: z.boolean(),
})
type Values = z.input<typeof schema>

const choices = [
  { id: 'storage', title: 'Extra storage' },
  { id: 'support', title: 'Priority support' },
  { id: 'reports', title: 'Advanced reports' },
  { id: 'history', title: 'Version history' },
] as const

export default function FormRhfComplexExample() {
  const form = useForm<Values>({
    defaultValues: { plan: '', billingPeriod: '', addons: [], emailNotifications: true },
    schema,
  })

  function renderPlan({ field }: FormRenderProps<Values['plan']>) {
    return (
      <FormItem>
        <span class="text-sm font-medium" id={field.id + '-label'}>Plan</span>
        <FormControl>
          <RadioGroup aria-labelledby={field.id + '-label'} value={field.value} onValueChange={field.onChange}>
            {['Basic', 'Pro'].map(plan => (
              <div key={plan} class="flex items-center gap-2">
                <RadioGroupItem value={plan.toLowerCase()} id={field.id + plan} />
                <Label for={field.id + plan}>{plan}</Label>
              </div>
            ))}
          </RadioGroup>
        </FormControl>
        <FormMessage role="alert" />
      </FormItem>
    )
  }

  function renderBillingPeriod({ field }: FormRenderProps<Values['billingPeriod']>) {
    return (
      <FormItem>
        <FormLabel>Billing period</FormLabel>
        <Select name={field.name} value={field.value} onValueChange={field.onChange}>
          <FormControl><SelectTrigger><SelectValue placeholder="Choose an option" /></SelectTrigger></FormControl>
          <SelectContent position="popper">
            <SelectItem value="month">Monthly</SelectItem>
            <SelectItem value="year">Yearly</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage role="alert" />
      </FormItem>
    )
  }

  function renderAddons({ field, fieldState }: FormRenderProps<Values['addons']>) {
    return (
      <FormItem>
        <fieldset class="grid gap-3" aria-invalid={!!field.error}
          aria-describedby={field.error ? fieldState.formMessageId : undefined}>
          <legend class="mb-2 text-sm font-medium">Add-ons</legend>
          {choices.map(choice => (
            <div key={choice.id} class="flex items-center gap-2">
              <Checkbox name={field.name} value={choice.id} id={field.id + choice.id}
                checked={field.value.includes(choice.id)} onCheckedChange={next => field.onChange(old =>
                  next === true ? [...old, choice.id] : old.filter(id => id !== choice.id)
                )} />
              <Label for={field.id + choice.id}>{choice.title}</Label>
            </div>
          ))}
        </fieldset>
        <FormMessage role="alert" />
      </FormItem>
    )
  }

  function renderEmailNotifications({ field }: FormRenderProps<Values['emailNotifications']>) {
    return (
      <FormItem>
        <div class="flex items-center gap-3">
          <FormControl><Switch checked={field.value} onCheckedChange={next => field.onChange(next === true)} /></FormControl>
          <FormLabel>Email receipts</FormLabel>
        </div>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription details</CardTitle>
        <CardDescription>Choose a plan, billing period and add-ons.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('plan')} render={renderPlan} />
          <FormField control={form.control('billingPeriod')} render={renderBillingPeriod} />
          <FormField control={form.control('addons')} render={renderAddons} />
          <FormField control={form.control('emailNotifications')} render={renderEmailNotifications} />
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2">
          <Button type="reset" variant="outline">Reset</Button>
          <Button type="submit" disabled={form.submitting()}>Submit</Button>
          <output class="text-sm text-muted-foreground">{form.submitted() ? 'Form validated' : ''}</output>
        </CardFooter>
      </Form>
    </Card>
  )
}
