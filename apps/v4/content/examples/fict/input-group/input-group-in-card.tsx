import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { $state } from 'fict'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function InputGroupInCardExample() {
  let email = $state('')
  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Invite your team</CardTitle>
        <CardDescription>Prepare an email invitation for a new member.</CardDescription>
      </CardHeader>
      <CardContent>
        <InputGroup>
          <InputGroupInput type="email" placeholder="me@example.org" aria-label="Recipient" value={email}
            onInput={event => { email = event.currentTarget.value }} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton asChild variant="secondary">
              <a href={'mailto:' + encodeURIComponent(email) + '?subject=Workspace%20invitation'}>Compose</a>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </CardContent>
    </Card>
  )
}
