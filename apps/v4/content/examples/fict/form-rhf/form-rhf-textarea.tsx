import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  about: z.string().min(10, 'Write at least 10 characters.').max(200, 'Keep your bio under 200 characters.'),
})
type Values = z.input<typeof schema>

export default function FormRhfTextareaExample() {
  const form = useForm<Values>({
    defaultValues: { about: '' },
    schema,
  })

  function renderAbout({ field }: FormRenderProps<Values['about']>) {
    return (
      <FormItem>
        <FormLabel>About you</FormLabel>
        <FormControl>
          <Textarea rows={3} value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormDescription>{field.value.length} / 200</FormDescription>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Personalization</CardTitle>
        <CardDescription>Tell teammates a little about yourself.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('about')} render={renderAbout} />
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
