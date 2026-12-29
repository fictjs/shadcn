import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Example, ExampleWrapper } from '@/components/ui/example'

export default function ExampleDemo() {
  return (
    <ExampleWrapper class="min-h-0 gap-4">
      <Example title="Status" class="p-6"><Badge variant="secondary">Draft</Badge></Example>
      <Example title="Actions" class="p-6"><Button size="sm">Publish</Button></Example>
    </ExampleWrapper>
  )
}
