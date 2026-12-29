export default function ScrollFadeSize() {
  return (
    <div class="grid w-full max-w-sm min-w-0 gap-4">
      <div class="scroll-fade scroll-fade-4 no-scrollbar h-44 overflow-y-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Vertical scroll-fade scroll-fade-4 list">
        <ul class="grid gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
      <div class="scroll-fade scroll-fade-24 no-scrollbar h-44 overflow-y-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Vertical scroll-fade scroll-fade-24 list">
        <ul class="grid gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
    </div>
  )
}
