import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'

export default function FormErrorDemo() {
  return (
    <Form class="w-full max-w-sm">
      <FormField name="email" error="This address is already in use.">
        <FormItem>
          <FormLabel>Email address</FormLabel>
          <FormControl><Input type="email" placeholder="you@example.com" /></FormControl>
          <FormDescription>Use your work email.</FormDescription>
          <FormMessage />
        </FormItem>
      </FormField>
    </Form>
  )
}
