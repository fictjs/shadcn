import { Plus as PlusIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ui/button-group'

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup>
      <Button variant="secondary">Button</Button>
      <ButtonGroupSeparator />
      <Button size="icon" variant="secondary" aria-label="Add">
        <Icon icon={PlusIcon} />
      </Button>
    </ButtonGroup>
  )
}
