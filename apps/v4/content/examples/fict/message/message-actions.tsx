import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageFooter, MessageGroup } from '@/components/ui/message'
import { CheckIcon, CopyIcon, RefreshCcwIcon, ThumbsDownIcon, ThumbsUpIcon } from '@/lib/example-icons'

export default function MessageActionsExample() {
  const answer = 'Press Enter to send your message.'
  let feedback = $state(0)
  let copied = $state(false)
  let notice = $state('')
  let failed = $state(true)
  function vote(value: number) {
    feedback = feedback === value ? 0 : value
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(answer)
      copied = true
      notice = ''
    } catch {
      notice = 'Select the text and copy it manually.'
    }
  }
  return (
    <TooltipProvider delayDuration={0}>
      <MessageGroup class="w-full max-w-md">
        <Message>
          <MessageContent>
            <Bubble variant="muted">
              <BubbleContent>{answer}</BubbleContent>
            </Bubble>
            <MessageFooter>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon-sm" variant="ghost" aria-label={copied ? 'Copied' : 'Copy'} onClick={() => copy()}>
                    {copied ? <CheckIcon /> : <CopyIcon />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{copied ? 'Copied' : 'Copy'}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Helpful"
                    aria-pressed={feedback === 1}
                    onClick={() => vote(1)}
                  >
                    <ThumbsUpIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Helpful</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Unhelpful"
                    aria-pressed={feedback === -1}
                    onClick={() => vote(-1)}
                  >
                    <ThumbsDownIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Unhelpful</TooltipContent>
              </Tooltip>
              <span role="status">{notice}</span>
            </MessageFooter>
          </MessageContent>
        </Message>
        <Message align="end">
          <MessageContent>
            <Bubble variant="muted" align="end">
              <BubbleContent>Could you send the install instructions?</BubbleContent>
            </Bubble>
            <MessageFooter>
              <span role="status">{failed ? 'Failed to send' : 'Sent'}</span>
              {failed ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label="Retry"
                      onClick={() => {
                        failed = false
                      }}
                    >
                      <RefreshCcwIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Retry</TooltipContent>
                </Tooltip>
              ) : null}
            </MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </TooltipProvider>
  )
}
