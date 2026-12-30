import { createSignal } from 'fict/advanced'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function SelectKeys() {
  const current = createSignal<string | null>(null)
  const selected = createSignal(['cyan'])
  return (
    <form>
      <Select aria-label="Fruit" aria-describedby="hint" className="root" name="fruit"
        isInvalid={!current()} value={current()} onChange={key => current(key)} placeholder="Choose">
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem id="plum">Purple plum</SelectItem>
            <SelectItem id="pear" isDisabled>Pear</SelectItem>
            <SelectItem id="lime">Lime</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <span id="hint">Choose fruit</span>
      <Select selectionMode="multiple" name="color" aria-label="Colors" value={selected} onChange={keys => selected(keys)}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem id="cyan">Sky</SelectItem>
          <SelectItem id="indigo">Night</SelectItem>
          <SelectItem id="red" isDisabled>Red</SelectItem>
        </SelectContent>
      </Select>
      <Select isDisabled name="ignored" defaultValue="a" aria-label="Disabled">
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem id="a">A</SelectItem></SelectContent>
      </Select>
      <button type="button" onClick={() => current(null)}>Clear</button>
      <Dialog>
        <DialogTrigger>Open editor</DialogTrigger>
        <DialogContent>
          <DialogTitle>Editor</DialogTitle>
          <DialogDescription>Choose a format</DialogDescription>
          <Select aria-label="Format" defaultValue="text">
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="html">HTML</SelectItem>
            </SelectContent>
          </Select>
          <input aria-label="Message" />
        </DialogContent>
      </Dialog>
      <output>{current()}|{selected().join(',')}</output>
    </form>
  )
}
