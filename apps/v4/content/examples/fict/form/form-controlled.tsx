import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

export default function FormControlledExample() {
  const form = useForm({
    defaultValues: { handle: '' },
    schema: z.object({ handle: z.string().min(3, 'Use at least three characters') }),
  })
  function renderHandle({ field }: FormRenderProps<string>) {
    return (
      <FormItem>
        <FormLabel>Handle</FormLabel>
        <FormControl>
          <Input value={field.value} onInput={event => field.onChange(event.currentTarget.value)} />
        </FormControl>
        <FormDescription>Public profile name</FormDescription>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Form class="grid max-w-sm gap-4" noValidate onSubmit={event => { void form.submit(event) }}>
      <FormField control={form.control('handle')} render={renderHandle} />
      <Button type="submit">Save</Button>
      <output>{form.submitted() ? form.value('handle') : ''}</output>
    </Form>
  )
}
