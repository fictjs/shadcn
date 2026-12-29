export default function ScrollFadeEdge() {
  return (
    <div class="grid w-full max-w-sm min-w-0 gap-4">
      <div class="scroll-fade-t no-scrollbar h-44 overflow-y-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Vertical scroll-fade-t list">
        <ul class="grid gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
      <div class="scroll-fade-b no-scrollbar h-44 overflow-y-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Vertical scroll-fade-b list">
        <ul class="grid gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
      <div class="scroll-fade-s no-scrollbar overflow-x-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Horizontal scroll-fade-s list">
        <ul class="flex w-max gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
      <div class="scroll-fade-e no-scrollbar overflow-x-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Horizontal scroll-fade-e list">
        <ul class="flex w-max gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
    </div>
  )
}
