import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'
import { MinusIcon } from '@/lib/component-icons'

const schema = z.object({
  emails: z.array(z.object({ address: z.email('Enter a valid email address.') })).min(1, 'Add an address.').max(5, 'Use up to five addresses.'),
})
type Values = z.input<typeof schema>

export default function FormRhfArrayExample() {
  const form = useForm<Values>({
    defaultValues: { emails: [{ address: '' }, { address: '' }] },
    schema,
  })

  function renderEmails({ field }: FormRenderProps<string>) {
    return (
      <FormItem>
        <FormLabel>Email address</FormLabel>
        <FormControl>
          <Input type="email" autoComplete="email" value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Contact emails</CardTitle>
        <CardDescription>Add up to five individual email addresses.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          {form.value('emails').map((_, index) => (
            <div class="flex items-start gap-2" key={index}>
              <FormField class="grow" control={form.control(`emails[${index}].address`)} render={renderEmails} />
              <Button type="button" variant="outline" class="mt-5" aria-label={'Remove email ' + (index + 1)}
                disabled={form.value('emails').length === 1}
                onClick={() => form.setValue('emails', current => current.filter((_, i) => i !== index))}><MinusIcon class="size-4" /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" disabled={form.value('emails').length >= 5}
            onClick={() => form.setValue('emails', current => [...current, { address: '' }])}>Add email</Button>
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
