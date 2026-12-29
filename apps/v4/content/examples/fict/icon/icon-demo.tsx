import { $state } from 'fict'
import { Check, Clipboard, Camera } from 'lucide'
import { Icon, createIcon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'

const CameraIcon = createIcon(Camera)

export default function IconDemoExample() {
  let saved = $state(false)
  return (
    <div class="flex items-center gap-3">
      <Button variant="outline" aria-pressed={saved} onClick={() => { saved = !saved }}>
        <Icon icon={saved ? Check : Clipboard} size={16} data-icon="inline-start" />
        {saved ? 'Saved' : 'Save'}
      </Button>
      <CameraIcon title="Photo" size={32} absoluteStrokeWidth />
    </div>
  )
}
