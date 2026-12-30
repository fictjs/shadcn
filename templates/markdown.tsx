import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { cn } from '@/lib/cn'
import {
  Markdown as MarkdownPrimitive,
  type MarkdownCodeProps,
  type MarkdownProps as PrimitiveProps,
} from '@/lib/primitives/markdown'

export type { MarkdownCodeProps }
export interface MarkdownProps extends PrimitiveProps {
  controls?: boolean
}

function MarkdownCodeBlock(props: MarkdownCodeProps) {
  return (
    <CodeBlock data-incomplete={props.incomplete || undefined}>
      <CodeBlockHeader>
        <CodeBlockTitle>{props.language || 'text'}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={props.code} disabled={props.incomplete} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers value={props.code} language={props.language} />
    </CodeBlock>
  )
}

const components = { code: MarkdownCodeBlock }

export function Markdown(props: MarkdownProps) {
  const { class: classProp, className = classProp, controls = true, components: custom, ...rest } = props
  return (
    <MarkdownPrimitive
      {...rest}
      components={custom ?? (controls ? components : undefined)}
      class={props.typeset ? className : cn(
        'cn-markdown w-full min-w-0 space-y-3 overflow-hidden text-sm leading-6 [overflow-wrap:anywhere]',
        '[&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold',
        '[&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_blockquote]:italic [&_a]:underline [&_a]:underline-offset-4',
        '[&_ol]:list-decimal [&_ul]:list-disc [&_:is(ol,ul)]:ps-5 [&_li[data-task]]:list-none [&_li[data-task]>p]:inline [&_input]:me-2',
        '[&_code:not(pre_code)]:rounded-sm [&_code:not(pre_code)]:bg-muted [&_code:not(pre_code)]:px-1 [&_code:not(pre_code)]:font-mono',
        '[&_[data-slot=markdown-table]]:overflow-x-auto [&_table]:w-full [&_:is(th,td)]:border [&_:is(th,td)]:px-3 [&_:is(th,td)]:py-1',
        '[&_th]:bg-muted/50 [&_img]:max-w-full [&_img]:rounded-lg',
        className,
      )}
    />
  )
}
