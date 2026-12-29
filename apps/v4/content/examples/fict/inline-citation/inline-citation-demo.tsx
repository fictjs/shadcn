import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Message, MessageContent } from '@/components/ui/message'

const docs = {
  url: 'https://fictjs.com',
  title: 'Fict documentation',
  description: 'Learn how components update with reactive state.',
}
const registry = {
  url: 'https://github.com/fictjs/shadcn',
  title: 'Fict shadcn',
  description: 'Browse the component registry and CLI source.',
}

function Citation(props: { source: typeof docs }) {
  const host = new URL(props.source.url).hostname
  return (
    <HoverCard openDelay={40} closeDelay={160}>
      <HoverCardTrigger asChild>
        <a href={props.source.url} target="_blank" rel="noreferrer" class="inline-flex rounded-full bg-muted px-2 text-xs leading-5 hover:underline">
          {host}<span class="sr-only"> (opens in a new tab)</span>
        </a>
      </HoverCardTrigger>
      <HoverCardContent class="grid w-64 gap-1 text-sm">
        <strong>{props.source.title}</strong>
        <p class="text-muted-foreground">{props.source.description}</p>
        <a href={props.source.url} target="_blank" rel="noreferrer" class="underline">Open source ↗</a>
      </HoverCardContent>
    </HoverCard>
  )
}

export default function InlineCitationDemoExample() {
  return (
    <Message class="max-w-md text-sm">
      <MessageContent>
        <p class="leading-8">
          Fict tracks dependencies at compile time <Citation source={docs} />.
          Copy individual components from the registry <Citation source={registry} /> and adapt them in your project.
        </p>
      </MessageContent>
    </Message>
  )
}
