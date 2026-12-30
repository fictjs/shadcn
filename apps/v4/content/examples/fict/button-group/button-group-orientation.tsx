import { Minus as MinusIcon, Plus as PlusIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'

export default function ButtonGroupOrientationExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
      <Button variant="outline" size="icon" aria-label="Increase volume">
        <Icon icon={PlusIcon} />
      </Button>
      <Button variant="outline" size="icon" aria-label="Decrease volume">
        <Icon icon={MinusIcon} />
      </Button>
    </ButtonGroup>
  )
}
