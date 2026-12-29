import { blockSource } from './source-template'

export const showcaseBlocks = [
  blockSource('button-01', 'A centered gradient button', `import { Button } from '@/components/ui/button'

export function Button01Block() {
  return (
    <div class="grid min-h-svh place-items-center">
      <Button type="button" class="bg-linear-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700">
        Amazing Button
      </Button>
    </div>
  )
}
`),
]
