import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Field, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { MaximizeIcon, MinimizeIcon } from '@/lib/example-icons'

export default function CollapsibleSettingsExample() {
  let open = $state(false)
  let radiusX = $state('0')
  let radiusY = $state('0')
  return (
    <Card class="w-full max-w-xs" size="sm">
      <CardHeader>
        <CardTitle>Radius</CardTitle>
        <CardDescription>Set the corner radius of the element.</CardDescription>
      </CardHeader>
      <CardContent>
        <Collapsible open={open} onOpenChange={next => { open = next }} class="flex items-start gap-2">
          <FieldGroup class="grid min-w-0 flex-1 grid-cols-2 gap-2">
            <Field><Input aria-label="Radius X" defaultValue="0" /></Field>
            <Field><Input aria-label="Radius Y" defaultValue="0" /></Field>
            <CollapsibleContent class="col-span-2 grid grid-cols-2 gap-2">
              <Field>
                <Input aria-label="Radius X expanded" value={radiusX} onInput={event => { radiusX = event.currentTarget.value }} />
              </Field>
              <Field>
                <Input aria-label="Radius Y expanded" value={radiusY} onInput={event => { radiusY = event.currentTarget.value }} />
              </Field>
            </CollapsibleContent>
          </FieldGroup>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="icon" aria-label={open ? 'Collapse radius controls' : 'Expand radius controls'}>
              {open ? <MinimizeIcon /> : <MaximizeIcon />}
            </Button>
          </CollapsibleTrigger>
        </Collapsible>
      </CardContent>
    </Card>
  )
}
