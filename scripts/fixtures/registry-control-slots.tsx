import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'

export default function Controls() {
  let changed = $state(false)
  return (
    <div>
      <Label htmlFor="query">Query</Label>
      <Input id="query" />
      <InputGroup><InputGroupInput aria-label="Search" /></InputGroup>
      <Textarea aria-label="Notes" />
      <Separator />
      <Checkbox defaultChecked aria-label="Accept" />
      <RadioGroup defaultValue="all"><RadioGroupItem value="all" aria-label="All" /></RadioGroup>
      <Slider defaultValue={[20, 50]} />
      <Switch aria-label="WiFi" />
      <Switch size="sm" aria-label="Bluetooth" />
      <Toggle>Mute</Toggle>
      <Button
        variant={changed ? 'outline' : 'default'}
        size={changed ? 'sm' : 'default'}
        disabled={changed}
        onClick={() => { changed = true }}
      >Send</Button>
      <Button asChild variant={changed ? 'link' : 'default'}><a href="#help">Help</a></Button>
      <Spinner />
    </div>
  )
}
