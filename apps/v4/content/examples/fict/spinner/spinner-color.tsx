import { Spinner } from '@/components/ui/spinner'

export default function SpinnerColorExample() {
  return (
    <div class="flex gap-4">
      <Spinner class="text-red-500" aria-label="Retrying" />
      <Spinner class="text-emerald-600" aria-label="Syncing" />
      <Spinner class="text-blue-500" aria-label="Downloading" />
    </div>
  )
}
