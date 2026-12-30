import { Save } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

function SaveIcon() {
  return <Icon icon={Save} size={16} />
}

export default function TooltipKeyboardExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild><Button variant="outline" size="icon-sm" aria-label="Save changes"><SaveIcon /></Button></TooltipTrigger>
        <TooltipContent class="pr-1.5"><div class="flex items-center gap-2">Save Changes <Kbd>S</Kbd></div></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
