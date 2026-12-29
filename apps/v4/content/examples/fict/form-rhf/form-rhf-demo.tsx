import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  title: z.string().min(5, 'Use at least 5 characters.').max(32, 'Limit the title to 32 characters.'),
  description: z.string().min(20, 'Include at least 20 characters.').max(100, 'Limit the description to 100 characters.'),
})
type Values = z.input<typeof schema>

export default function FormRhfDemoExample() {
  const form = useForm<Values>({
    defaultValues: { title: '', description: '' },
    schema,
  })

  function renderTitle({ field }: FormRenderProps<Values['title']>) {
    return (
      <FormItem>
        <FormLabel>Bug title</FormLabel>
        <FormControl>
          <Input placeholder="What went wrong?" value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormMessage role="alert" />
      </FormItem>
    )
  }

  function renderDescription({ field }: FormRenderProps<Values['description']>) {
    return (
      <FormItem>
        <FormLabel>Description</FormLabel>
        <FormControl>
          <Textarea rows={4} value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormDescription>{field.value.length} / 100</FormDescription>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Bug report</CardTitle>
        <CardDescription>Include the steps needed to reproduce the issue.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('title')} render={renderTitle} />
          <FormField control={form.control('description')} render={renderDescription} />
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
