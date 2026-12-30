import { renderElement } from '@/lib/primitives/render-element'
import { $state } from 'fict'

export default function RenderElementDemoExample() {
  let saved = $state(false)
  return (
    <div class="flex items-center gap-3">
      {renderElement('button', {
        type: 'button',
        class: 'rounded-md border px-3 py-2 text-sm shadow-xs',
        onClick: () => { saved = !saved },
        render: (attrs, state) => <button {...attrs} aria-pressed={state.active()}>{state.active() ? 'Remove bookmark' : 'Bookmark'}</button>,
      }, { active: () => saved })}
      <output class="text-sm text-muted-foreground">{saved ? 'Saved' : 'Unsaved'}</output>
    </div>
  )
}
