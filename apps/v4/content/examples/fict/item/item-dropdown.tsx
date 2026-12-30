import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { ChevronDownIcon } from '@/lib/component-icons'

const people = [
  ['shadcn', 'shadcn@vercel.com'],
  ['maxleiter', 'maxleiter@vercel.com'],
  ['evilrabbit', 'evilrabbit@vercel.com'],
] as const

export default function ItemDropdownExample() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Select <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-48">
        <DropdownMenuGroup>
          {people.map(([name, email]) => (
            <DropdownMenuItem key={email}>
              <Item size="xs" class="w-full p-2">
                <ItemMedia>
                  <Avatar class="size-6.5">
                    <AvatarImage src={`https://github.com/${name}.png`} alt={name} class="grayscale" />
                    <AvatarFallback>{name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent class="gap-0">
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription class="leading-none">{email}</ItemDescription>
                </ItemContent>
              </Item>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
