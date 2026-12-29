import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  twoFactor: z.boolean().refine(enabled => enabled, 'Enable two-factor authentication to continue.'),
})
type Values = z.input<typeof schema>

export default function FormRhfSwitchExample() {
  const form = useForm<Values>({
    defaultValues: { twoFactor: false },
    schema,
  })

  function renderTwoFactor({ field }: FormRenderProps<Values['twoFactor']>) {
    return (
      <FormItem>
        <div class="flex items-center gap-3">
          <FormControl><Switch checked={field.value} onCheckedChange={next => field.onChange(next === true)} /></FormControl>
          <FormLabel>Two-factor authentication</FormLabel>
        </div>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Security settings</CardTitle>
        <CardDescription>Choose whether to require a second sign-in step.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('twoFactor')} render={renderTwoFactor} />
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
