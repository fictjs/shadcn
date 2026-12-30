import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PlusIcon } from '@/lib/example-icons'

export default function AvatarBadgeIconExample() {
  return <Avatar><AvatarImage class="grayscale" src="https://github.com/pranathip.png" alt="@pranathip" /><AvatarFallback>PP</AvatarFallback><AvatarBadge><PlusIcon /></AvatarBadge></Avatar>
}
