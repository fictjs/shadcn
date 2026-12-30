import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { MinusIcon, PlusIcon } from '@/lib/example-icons'

export default function ButtonGroupOrientationExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
      <Button variant="outline" size="icon" aria-label="Increase volume">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Decrease volume">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  )
}
