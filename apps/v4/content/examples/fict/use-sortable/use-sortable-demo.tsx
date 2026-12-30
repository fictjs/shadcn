import { $state } from 'fict'
import { moveItem, useSortable } from '@/lib/hooks/use-sortable'

export default function UseSortableDemoExample() {
  let steps = $state(['Draft', 'Review', 'Publish'])
  const sortable = useSortable({
    ids: () => steps,
    onMove(from, to) { steps = moveItem(steps, value => value, from, to) },
  })
  return (
    <div class="grid w-full max-w-sm gap-3">
      <p class="text-sm text-muted-foreground">Drag a step or press Space, then use the arrow keys and press Enter.</p>
      <ol class="grid gap-2" data-sortable-list="">
        {steps.map(step => {
          const handle = sortable.handle(step)
          return (
            <li key={step} data-sortable-id={step}>
              <button type="button" aria-pressed={sortable.active() === step} {...handle}
                class="w-full cursor-grab touch-none rounded-md border bg-card px-4 py-2 text-start text-sm shadow-xs aria-pressed:bg-muted">
                {step}
              </button>
            </li>
          )
        })}
      </ol>
      <output class="text-sm" aria-live="polite">{sortable.status()}</output>
    </div>
  )
}
