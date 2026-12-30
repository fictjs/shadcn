import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertTriangleIcon } from '@/lib/example-icons'

export default function AlertColorsExample() {
  return (
    <Alert class="border-amber-500/50 text-amber-700 dark:text-amber-300">
      <AlertTriangleIcon />
      <AlertTitle>Your subscription will expire in 3 days.</AlertTitle>
      <AlertDescription>
        Renew now to avoid service interruption or upgrade to a paid plan to continue using the service.
      </AlertDescription>
    </Alert>
  )
}
