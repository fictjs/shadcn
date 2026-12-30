import { createSignal } from 'fict/advanced'
import { Button, type ButtonProps } from '@/components/ui/button'
import { InputGroupButton } from '@/components/ui/input-group'
import { AttachmentAction } from '@/components/ui/attachment'
import { CodeBlockCopyButton } from '@/components/ui/code-block'

function WrappedButton(props: ButtonProps) {
  const { variant = 'ghost', ...rest } = props
  return <Button variant={variant} {...rest} />
}

export default function ButtonPress() {
  const active = createSignal(false)
  function toggle() { active(!active()) }
  const log = createSignal('')
  const disabled = createSignal(false)
  const record = (label: string) => log(log() + label)
  return (
    <div>
      <Button onClick={() => record('C')} onPress={event => { event.currentTarget.focus(); record('P') }} isDisabled={disabled()}>Press</Button>
      <Button onClick={event => event.preventDefault()} onPress={() => record('bad')}>Cancel</Button>
      <Button render={<span />} nativeButton={false} isDisabled={disabled()} onPress={() => record('R')}>Custom</Button>
      <Button asChild isDisabled={disabled()} onPress={() => record('L')}><a href="#link">Navigate</a></Button>
      <Button render={<button />} isDisabled={disabled()} onPress={() => record('N')}>Native</Button>
      <InputGroupButton onPress={() => record('G')} isDisabled={disabled()}>Group</InputGroupButton>
      <AttachmentAction onPress={() => record('A')}>Archive</AttachmentAction>
      <CodeBlockCopyButton value="sample" isDisabled={disabled()} />
      <button type="button" onClick={() => disabled(!disabled())}>Lock</button>
      <WrappedButton aria-pressed={active()} onPress={toggle}>Sticky</WrappedButton>
      <WrappedButton asChild aria-pressed={active()} onPress={toggle}><button>Wrapped</button></WrappedButton>
      <WrappedButton render={<button />} aria-pressed={active()} onPress={toggle}>Render</WrappedButton>
      <output>{log()}</output>
    </div>
  )
}
