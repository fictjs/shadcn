import { useIsMobile } from '@/lib/hooks/use-mobile'
import { Badge } from '@/components/ui/badge'

export default function UseMobileDemoExample() {
  const compact = useIsMobile('(max-width: 768px)')
  return (
    <Badge variant="secondary">{compact() ? 'Compact navigation' : 'Desktop navigation'}</Badge>
  )
}
