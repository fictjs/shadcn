import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxEmpty } from '@/components/ui/combobox'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'

export default function ComboboxFormExample() {
  let summary = $state('')
  let error = $state('')
  const languages = ['English', 'Español', '中文', 'Français', 'Italiano']
  return (
    <Form class="grid w-full max-w-sm gap-4" noValidate onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = languages.includes(String(data.get('language'))) ? String(data.get('language')) : ''
      error = value ? '' : 'Choose a language from the list.'
      summary = value
    }}>
      <FormField name="language" error={error || undefined}>
        <FormItem>
          <FormLabel>Language</FormLabel>
          <Combobox items={languages} name="language">
            <FormControl name=""><ComboboxInput placeholder="Choose a language" /></FormControl>
            <ComboboxContent>
              <ComboboxEmpty>No languages found.</ComboboxEmpty>
              <ComboboxList>
                {languages.map(language => <ComboboxItem key={language} value={language}>{language}</ComboboxItem>)}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FormDescription>Search the list to choose a language.</FormDescription>
          <FormMessage role="alert" />
        </FormItem>
      </FormField>
      <Button type="submit">Submit</Button>
      <output class="text-sm text-muted-foreground">{summary}</output>
    </Form>
  )
}
