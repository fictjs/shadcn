import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { DirectionProvider } from '@/components/ui/direction'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'

export default function CrossOffset() {
  return (
    <div style={{ width: '320px', margin: '180px auto' }}>
      <Popover placement="bottom" offset={8} crossOffset={-16}>
        <PopoverTrigger>Center</PopoverTrigger>
        <PopoverContent style={{ width: '140px' }} collisionPadding={4}>Center panel</PopoverContent>
      </Popover>
      <Popover placement="left" offset={8} crossOffset={12}>
        <PopoverTrigger>Side</PopoverTrigger>
        <PopoverContent avoidCollisions={false}>Side panel</PopoverContent>
      </Popover>
      <Popover placement="bottom start" offset={8} crossOffset={-16}>
        <PopoverTrigger>End</PopoverTrigger>
        <PopoverContent align="end" avoidCollisions={false}>End panel</PopoverContent>
      </Popover>
      <TooltipProvider delayDuration={0}>
        <Tooltip placement="top" crossOffset={12}>
          <TooltipTrigger>Info</TooltipTrigger>
          <TooltipContent>Details on this action</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DirectionProvider dir="rtl">
        <Popover placement="top start" offset={8} crossOffset={-16}>
          <PopoverTrigger>RTL</PopoverTrigger>
          <PopoverContent avoidCollisions={false}>RTL panel</PopoverContent>
        </Popover>
        <DropdownMenu placement="bottom end" offset={8} crossOffset={-4}>
          <DropdownMenuTrigger>Options</DropdownMenuTrigger>
          <DropdownMenuContent avoidCollisions={false}><DropdownMenuItem>Edit</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
      </DirectionProvider>
    </div>
  )
}
