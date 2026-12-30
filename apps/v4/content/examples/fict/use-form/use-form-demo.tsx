import { $state } from 'fict'
import { useForm } from '@/lib/hooks/use-form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function UseFormDemoExample() {
  let name = $state('Alex')
  const form = useForm({
    defaultValues: { name: 'Alex' },
    onSubmit: ({ value }) => { name = value.name },
  })
  return (
    <form class="grid w-full max-w-xs gap-3" onSubmit={event => { void form.submit(event) }}>
      <Label for="display-name">Display name</Label>
      <Input id="display-name" autoComplete="name" required
        value={form.value('name')} onInput={event => form.setValue('name', event.currentTarget.value)} />
      <Button type="submit" disabled={form.submitting()}>Save changes</Button>
      <output class="text-sm text-muted-foreground">Profile: {name}</output>
    </form>
  )
}
