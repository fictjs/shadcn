import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'

export default function RenderTargets() {
  const count = createSignal(0)
  const locked = createSignal(false)
  const log = createSignal('')
  return (
    <div class="grid gap-4 p-8">
      <Button render={<span class="original" onClick={() => log(log() + 'host')} />}
        nativeButton={false} disabled={locked()} class="outer"
        onClick={() => { log(log() + 'button'); count(count() + 1) }}>
        Count {count()}
      </Button>
      <Button render={<button type="button" />} onClick={() => locked(!locked())}>
        {locked() ? 'Enable' : 'Disable'}
      </Button>
      <Button render={<a href={'#item-' + count()} />} nativeButton={false}>Open {count()}</Button>
      <output>{log()}</output>
    </div>
  )
}
