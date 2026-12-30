import {
  AlertTriangle as AlertTriangleIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Copy as CopyIcon,
  Share as ShareIcon,
  Trash as TrashIcon,
  UserRoundX as UserRoundXIcon,
  VolumeOff as VolumeOffIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function ButtonGroupDropdownExample() {
  return (
    <ButtonGroup>
      <Button variant="outline">Follow</Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" class="pl-2!" aria-label="Follow options">
            <Icon icon={ChevronDownIcon} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-44">
            <DropdownMenuItem>
              <Icon icon={VolumeOffIcon} />
              Mute Conversation
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={CheckIcon} />
              Mark as Read
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={AlertTriangleIcon} />
              Report Conversation
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={UserRoundXIcon} />
              Block User
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={ShareIcon} />
              Share Conversation
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon icon={CopyIcon} />
              Copy Conversation
            </DropdownMenuItem>
          <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Icon icon={TrashIcon} />
              Delete Conversation
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
