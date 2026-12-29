import { z } from 'zod'
import { useForm } from '@/lib/hooks/use-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, type FormRenderProps } from '@/components/ui/form'

const schema = z.object({
  language: z.string().min(1, 'Choose a language.').refine(value => value !== 'auto', 'Choose a specific language.'),
})
type Values = z.input<typeof schema>

export default function FormRhfSelectExample() {
  const form = useForm<Values>({
    defaultValues: { language: '' },
    schema,
  })

  function renderLanguage({ field }: FormRenderProps<Values['language']>) {
    return (
      <FormItem>
        <FormLabel>Language</FormLabel>
        <Select name={field.name} value={field.value} onValueChange={field.onChange}>
          <FormControl><SelectTrigger><SelectValue placeholder="Choose an option" /></SelectTrigger></FormControl>
          <SelectContent position="popper">
            <SelectItem value="auto">Auto-detect</SelectItem>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="es">Español</SelectItem>
            <SelectItem value="zh">中文</SelectItem>
            <SelectItem value="ja">日本語</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage role="alert" />
      </FormItem>
    )
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Language preferences</CardTitle>
        <CardDescription>Choose your preferred interface language.</CardDescription>
      </CardHeader>
      <Form noValidate class="grid gap-5"
        onSubmit={event => { void form.submit(event) }}
        onReset={event => { event.preventDefault(); form.reset() }}>
        <CardContent class="grid gap-5">
          <FormField control={form.control('language')} render={renderLanguage} />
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
