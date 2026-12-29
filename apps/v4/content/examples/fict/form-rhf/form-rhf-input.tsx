import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  username: z.string().min(3, 'Use at least 3 characters.').max(10, 'Use at most 10 characters.').regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers or underscores.'),
})
type Values = z.input<typeof schema>

export default function FormRhfInputExample() {
  const form = useForm<Values>({
    defaultValues: { username: '' },
    schema,
  })

  function renderUsername({ field }: FormRenderProps<Values['username']>) {
    return (
      <FormItem>
        <FormLabel>Username</FormLabel>
        <FormControl>
          <Input autoComplete="username" placeholder="alex_7" value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Profile settings</CardTitle>
        <CardDescription>Pick a public username.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('username')} render={renderUsername} />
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
