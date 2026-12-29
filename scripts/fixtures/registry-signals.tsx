import { createSignal } from 'fict/advanced'

import { Progress, ProgressLabel, ProgressValue, ProgressTrack, ProgressIndicator } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'

export default function RegistrySignals() {
  const value = createSignal<number | null>(25)
  const max = createSignal(100)
  const orientation = createSignal<'horizontal' | 'vertical'>('horizontal')
  const decorative = createSignal(false)
  return (
    <div>
      <Progress aria-label="Upload" value={value} max={max} />
      <Progress value={value} max={max}>
        <ProgressLabel>Files</ProgressLabel>
        <ProgressValue />
        <ProgressTrack><ProgressIndicator /></ProgressTrack>
      </Progress>
      <button onClick={() => value(50)}>Advance</button>
      <button onClick={() => max(200)}>Double maximum</button>
      <button onClick={() => value(null)}>Wait</button>
      <div class="h-16 w-24">
        <Separator id="rule" orientation={orientation} decorative={decorative} />
      </div>
      <button onClick={() => orientation('vertical')}>Rotate</button>
      <button onClick={() => decorative(true)}>Decorate</button>
    </div>
  )
}
