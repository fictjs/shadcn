import { LoaderIcon } from '@/lib/example-icons'

export default function SpinnerCustomExample() {
  return (
    <div class="flex items-center gap-4">
      <LoaderIcon role="status" aria-label="Loading" class="size-4 animate-spin" />
    </div>
  )
}
