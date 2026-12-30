import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Form, FormControl, FormField, FormItem, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  plan: z.string().refine(value => ['basic', 'pro'].includes(value), 'Choose a plan.'),
})
type Values = z.input<typeof schema>

export default function FormRhfRadiogroupExample() {
  const form = useForm<Values>({
    defaultValues: { plan: '' },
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
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription plan</CardTitle>
        <CardDescription>Select the plan that fits your team.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('plan')} render={renderPlan} />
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
