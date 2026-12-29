import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'

export default function CodeBlockChatExample() {
  const code = 'function total(items: number[]) {\n  return items.reduce((sum, item) => sum + item, 0)\n}'
  return (
    <MessageGroup class="w-full max-w-lg">
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted"><BubbleContent>How can I sum an array?</BubbleContent></Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-2">
          <p>Use reduce with an initial value of zero.</p>
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>sum.ts</CodeBlockTitle>
              <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent wrap value={code} language="ts" />
          </CodeBlock>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}
