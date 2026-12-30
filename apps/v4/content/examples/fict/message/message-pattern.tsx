import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message'
import { CheckIcon, CopyIcon, PencilIcon, RefreshCcwIcon, ThumbsDownIcon, ThumbsUpIcon } from '@/lib/example-icons'

export default function MessagePatternExample() {
  let question = $state('How do I start a development server?')
  let answer = $state('Run pnpm dev in your project directory.')
  let editing = $state(false)
  function save(event: SubmitEvent) {
    event.preventDefault()
    const next = String(new FormData(event.currentTarget as HTMLFormElement).get('question')).trim()
    if (!next) return
    question = next
    reply(next)
  }
  function reply(next: string) {
    answer = next.toLowerCase().includes('build')
      ? 'Run pnpm build to create the production bundle.'
      : 'Run pnpm dev in your project directory.'
    editing = false
    feedback = 0
    copied = false
    notice = ''
  }
  let feedback = $state(0)
  let copied = $state(false)
  let notice = $state('')
  function vote(value: number) {
    feedback = feedback === value ? 0 : value
  }
  async function copy(prompt = false) {
    try {
      const text = prompt ? question : answer
      await navigator.clipboard.writeText(text)
      if (text !== (prompt ? question : answer)) return
      if (prompt) {
        notice = 'Question copied'
        return
      }
      copied = true
      notice = ''
    } catch {
      notice = 'Select the text and copy it manually.'
    }
  }
  return (
    <TooltipProvider delayDuration={0}>
      <MessageGroup class="w-full max-w-lg">
        <Message align="end">
          <MessageContent>
            {editing ? (
              <form class="flex w-full gap-2" onSubmit={save}>
                <Input name="question" aria-label="Question" defaultValue={question} required />
                <Button type="submit">Save</Button>
              </form>
            ) : (
              <Bubble align="end" variant="muted">
                <BubbleContent>{question}</BubbleContent>
              </Bubble>
            )}
            <MessageFooter class="flex-wrap">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon-sm" variant="ghost" aria-label="Copy question" onClick={() => copy(true)}>
                    <CopyIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy question</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={editing ? 'Cancel' : 'Edit'}
                    onClick={() => {
                      editing = !editing
                    }}
                  >
                    <PencilIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{editing ? 'Cancel' : 'Edit'}</TooltipContent>
              </Tooltip>
            </MessageFooter>
          </MessageContent>
        </Message>
        <Message>
          <MessageAvatar>AI</MessageAvatar>
          <MessageContent>
            <MessageHeader>Assistant</MessageHeader>
            <p class="text-sm">{answer}</p>
            <MessageFooter class="flex-wrap">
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
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Retry"
                    disabled={editing}
                    onClick={() => {
                      reply(question)
                      notice = 'Reply regenerated'
                    }}
                  >
                    <RefreshCcwIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Retry</TooltipContent>
              </Tooltip>
              <span role="status">{notice}</span>
            </MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </TooltipProvider>
  )
}
