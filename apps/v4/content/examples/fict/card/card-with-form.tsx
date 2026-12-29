import { $state } from 'fict'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function CardWithFormExample() {
  let framework = $state('Fict Kit')
  let preview = $state('')
  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>Prepare a local project configuration.</CardDescription>
      </CardHeader>
      <form class="grid gap-6" onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        preview = String(data.get('name')).trim() + ' · ' + data.get('framework')
      }} onReset={() => { framework = 'Fict Kit'; preview = '' }}>
        <CardContent class="grid gap-4">
          <div class="grid gap-2">
            <Label for="project-name">Name</Label>
            <Input id="project-name" name="name" required pattern=".*\S.*" placeholder="Name of your project" />
          </div>
          <div class="grid gap-2">
            <Label for="project-framework">Framework</Label>
            <Select name="framework" value={framework} onValueChange={value => { framework = value }}>
              <SelectTrigger id="project-framework"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="Fict Kit">Fict Kit</SelectItem>
                <SelectItem value="Vite">Vite</SelectItem>
                <SelectItem value="Astro">Astro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <output class="text-sm text-muted-foreground">{preview}</output>
        </CardContent>
        <CardFooter class="justify-between">
          <Button variant="outline" type="reset">Cancel</Button>
          <Button type="submit">Create</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
