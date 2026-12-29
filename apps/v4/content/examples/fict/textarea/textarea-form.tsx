import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'

export default function TextareaFormExample() {
  let summary = $state('')
  let error = $state('')
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = String(data.get('bio') ?? '').trim().length >= 10 ? String(data.get('bio')).trim() : ''
      error = value ? '' : 'Write at least 10 characters.'
      summary = value
    }}>
      <FormField name="bio" error={error || undefined}>
        <FormItem>
          <FormLabel>Bio</FormLabel>
          <FormControl><Textarea placeholder="Tell us about yourself" maxLength={160} rows={4} /></FormControl>
          <FormDescription>Use between 10 and 160 characters.</FormDescription>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
