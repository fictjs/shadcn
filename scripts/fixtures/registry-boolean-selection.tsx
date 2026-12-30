import { createSignal } from 'fict/advanced'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'

export default function BooleanSelection() {
  const enabled = createSignal(false)
  const mixed = createSignal(true)
  const legacy = createSignal('')
  return (
    <div>
      <Checkbox aria-label="Select" isSelected={enabled()} isIndeterminate={mixed()}
        isInvalid={!enabled()} onChange={value => { mixed(false); enabled(value) }} />
      <Checkbox aria-label="Locked" defaultSelected isDisabled />
      <Switch aria-label="Sync" isSelected={enabled} onChange={value => enabled(value)} />
      <Switch aria-label="Fixed" defaultSelected isDisabled />
      <Toggle isSelected={enabled()} onChange={value => enabled(value)}>Pin</Toggle>
      <Toggle isDisabled defaultSelected>Always</Toggle>
      <Checkbox aria-label="Legacy" onChange={event => legacy(event.currentTarget.tagName)} />
      <output>{String(enabled())}</output>
      <output>{legacy()}</output>
    </div>
  )
}
