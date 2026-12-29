import { createSignal } from 'fict/advanced'

import { Progress } from '@/components/ui/progress'

export default function RegistrySignals() {
  const value = createSignal<number | null>(25)
  const max = createSignal(100)
  return (
    <div>
      <Progress aria-label="Upload" value={value} max={max} />
      <button onClick={() => value(50)}>Advance</button>
      <button onClick={() => max(200)}>Double maximum</button>
      <button onClick={() => value(null)}>Wait</button>
    </div>
  )
}
