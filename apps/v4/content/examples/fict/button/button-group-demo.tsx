import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadio,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArchiveIcon, ArrowLeftIcon, CalendarPlusIcon, ClockIcon, ListFilterIcon, MailCheckIcon,
  MoreHorizontalIcon, TagIcon, Trash2Icon,
} from '@/lib/example-icons'

export default function ButtonGroupDemoExample() {
  let label = $state('personal')

  return (
    <div class="flex flex-wrap gap-2">
      <ButtonGroup><Button variant="outline" size="icon" aria-label="Go back"><ArrowLeftIcon class="rtl:rotate-180" /></Button></ButtonGroup>
      <ButtonGroup><Button variant="outline">Archive</Button><Button variant="outline">Report</Button></ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Snooze</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="More options"><MoreHorizontalIcon size={16} /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem><MailCheckIcon />Mark as Read</DropdownMenuItem>
            <DropdownMenuItem><ArchiveIcon />Archive</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem><ClockIcon />Snooze</DropdownMenuItem>
            <DropdownMenuItem><CalendarPlusIcon />Add to Calendar</DropdownMenuItem>
            <DropdownMenuItem><ListFilterIcon />Add to List</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><TagIcon />Label As...</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadio value={label} onValueChange={value => { label = String(value) }}>
                  <DropdownMenuRadioItem value="personal">Personal</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="work">Work</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="other">Other</DropdownMenuRadioItem>
                </DropdownMenuRadio>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive"><Trash2Icon />Trash</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </div>
  )
}
