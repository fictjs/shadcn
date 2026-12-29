export default function ScrollFadeHorizontal() {
  return (
    <div class="grid w-full max-w-sm min-w-0 gap-4">
      <div class="scroll-fade-x no-scrollbar overflow-x-auto rounded-lg border" dir="ltr" tabIndex={0} role="region" aria-label="Horizontal scroll-fade-x list">
        <ul class="flex w-max gap-1 p-2">
          {Array.from({ length: 14 }, (_, i) => <li key={i} class="rounded-md bg-muted px-4 py-3 text-sm">Project {i + 1}</li>)}
        </ul>
      </div>
    </div>
  )
}
