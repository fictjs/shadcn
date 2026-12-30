import { createSignal } from 'fict/advanced'
import { Popover, PopoverTrigger, PopoverContent, PopoverPortal } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectValue, SelectTrigger } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'

export default function PopoverBranches() {
  const outside = createSignal(0)
  return (
    <div style={{ padding: '70px' }}>
      <Popover>
        <PopoverTrigger>Outer</PopoverTrigger>
        <PopoverContent className="outer" onInteractOutside={() => outside(outside() + 1)}>
          <Popover>
            <PopoverTrigger>Child</PopoverTrigger>
            <PopoverPortal>
              <PopoverContent className="child"><button>Keep editing</button></PopoverContent>
            </PopoverPortal>
          </Popover>
          <Select>
            <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Choose" /></SelectTrigger>
            <SelectContent><SelectItem value="pear">Pear</SelectItem></SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger>Options</DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuItem>Save</DropdownMenuItem></DropdownMenuContent>
          </DropdownMenu>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>Unrelated</PopoverTrigger>
        <PopoverContent>Elsewhere</PopoverContent>
      </Popover>
      <output>{outside()}</output>
    </div>
  )
}
