import { $state } from 'fict'
import { createChat } from '@/lib/hooks/create-tanstack-chat'
import { Button } from '@/components/ui/button'

export default function CreateTanstackChatDemoExample() {
  const script = createChat().user('What is next?').assistant('Review the draft.')
  let count = $state(1)
  return (
    <div class="grid max-w-sm gap-3">
      <ol class="grid gap-2 text-sm">
        {script.get(count).map(message => (
          <li key={message.id}><strong>{message.role}: </strong>
            {message.parts.map(part => part.type === 'text' ? part.content : '')}
          </li>
        ))}
      </ol>
      <Button variant="outline" onClick={() => count = count === 1 ? 2 : 1}>
        {count === 1 ? 'Show answer' : 'Hide answer'}
      </Button>
    </div>
  )
}
