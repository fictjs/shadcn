import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export default function ButtonLoadingExample() {
  return (
    <Button disabled aria-busy="true">
      <Spinner size="sm" aria-label="Signing in" /> Please wait
    </Button>
  )
}
