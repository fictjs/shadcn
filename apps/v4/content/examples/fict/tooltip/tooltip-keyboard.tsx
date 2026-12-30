import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { SaveIcon } from '@/lib/example-icons'

export default function TooltipKeyboardExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild><Button variant="outline" size="icon-sm" aria-label="Save changes"><SaveIcon size={16} /></Button></TooltipTrigger>
        <TooltipContent class="pr-1.5"><div class="flex items-center gap-2">Save Changes <Kbd>S</Kbd></div></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
