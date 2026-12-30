import { $state } from 'fict'
import { useHighlightedCode } from '@/lib/hooks/use-highlighted-code'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function UseHighlightedCodeDemoExample() {
  let code = $state('export const count = 42')
  const lines = useHighlightedCode(() => code, 'ts')
  return (
    <div class="grid w-full max-w-lg gap-3">
      <Label for="sample-code">TypeScript input</Label>
      <Textarea id="sample-code" class="font-mono text-sm" value={code} onInput={event => code = event.currentTarget.value} />
      <pre class="overflow-x-auto rounded-md border p-3 text-sm"><code>{lines().map((line, index) => (
        <span class="block min-h-[1lh]" key={index}>{line}</span>
      ))}</code></pre>
    </div>
  )
}
