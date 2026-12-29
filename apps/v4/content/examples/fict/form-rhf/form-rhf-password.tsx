import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  password: z.string().min(8, 'Use at least 8 characters.')
    .regex(/[a-z]/, 'Include a lowercase letter.')
    .regex(/[A-Z]/, 'Include an uppercase letter.')
    .regex(/\d/, 'Include a digit.')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Include a special character.'),
})
type Values = z.input<typeof schema>

const rules = [
  { title: '8 characters', test: (value: string) => value.length >= 8 },
  { title: 'Lowercase', test: (value: string) => /[a-z]/.test(value) },
  { title: 'Uppercase', test: (value: string) => /[A-Z]/.test(value) },
  { title: 'Number', test: (value: string) => /\d/.test(value) },
  { title: 'Symbol', test: (value: string) => /[!@#$%^&*(),.?":{}|<>]/.test(value) },
]

export default function FormRhfPasswordExample() {
  const form = useForm<Values>({
    defaultValues: { password: '' },
    schema,
  })

  function renderPassword({ field }: FormRenderProps<Values['password']>) {
    return (
      <FormItem>
        <FormLabel>Password</FormLabel>
        <FormControl>
          <Input autoComplete="new-password" type="password" value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <Progress value={rules.filter(rule => rule.test(field.value)).length} max={rules.length} aria-label="Requirements met" />
        <ul class="flex flex-wrap gap-2 text-xs">
          {rules.map(rule => (
            <li key={rule.title} class={rule.test(field.value) ? 'text-emerald-700' : 'text-muted-foreground'}>
              {rule.test(field.value) ? '✓ ' : '○ '}{rule.title}
            </li>
          ))}
        </ul>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create password</CardTitle>
        <CardDescription>Check all four character types and the minimum length.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('password')} render={renderPassword} />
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
