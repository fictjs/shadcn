import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

const schema = z.object({
  language: z.string().min(1, 'Choose a language.').refine(value => value !== 'auto', 'Choose a specific language.'),
})

export default function FormTanstackSelectExample() {
  const form = useForm<z.input<typeof schema>>({
    defaultValues: { language: '' },
    schema,
  })
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Language preferences</CardTitle>
        <CardDescription>Choose your preferred interface language.</CardDescription>
      </CardHeader>
      <form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!form.error('language')}>
              <FieldLabel for="form-tanstack-select-language">Language</FieldLabel>
              <Select name="language" value={form.value('language')} onValueChange={next => form.setValue('language', next)}>
                <SelectTrigger id="form-tanstack-select-language" aria-invalid={!!form.error('language')}
                  aria-describedby={form.error('language') ? 'form-tanstack-select-language-error' : undefined}><SelectValue placeholder="Choose an option" /></SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="auto">Auto-detect</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="zh">中文</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                </SelectContent>
              </Select>
              <FieldError id="form-tanstack-select-language-error" errors={form.issues('language')} />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2">
          <Button type="reset" variant="outline">Reset</Button>
          <Button type="submit" disabled={form.submitting()}>Submit</Button>
          <output class="text-sm text-muted-foreground">{form.submitted() ? 'Form validated' : ''}</output>
        </CardFooter>
      </form>
    </Card>
  )
}
