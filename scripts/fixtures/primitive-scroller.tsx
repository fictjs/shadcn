import type { JSX } from 'fict'
import {
  MessageScroller as Scroller,
  useMessageScroller,
  useMessageScrollerVisibility,
} from '@fictjs/shadcn-primitives/message-scroller'

function EndButton(props: JSX.IntrinsicElements['button'], state: { active: boolean; direction: string }) {
  return <button {...props} data-available={String(state.active)} data-target={state.direction} />
}

function Transcript() {
  const api = useMessageScroller()
  const visibility = useMessageScrollerVisibility()
  const snapshot = () => visibility.currentAnchorId + '|' + visibility.visibleMessageIds.join(',')
  return (
    <Scroller.Root>
      <Scroller.Viewport style={{ height: '200px', overflowY: 'scroll' }}>
        <Scroller.Content>
          {Array.from({ length: 10 }, (_, i) => (
            <Scroller.Item messageId={'m' + i} scrollAnchor={i % 3 === 0} style={{ height: '60px' }}>
              Message {i}
            </Scroller.Item>
          ))}
        </Scroller.Content>
      </Scroller.Viewport>
      <Scroller.Button direction="start" behavior="instant" class="base" render={<button class="replacement" />} />
      <Scroller.Button direction="end" behavior="instant" render={EndButton} />
      <button onClick={() => api.scrollToMessage('m4', { align: 'center' })}>Middle</button>
      <button onClick={event => {
        event.currentTarget.dataset.handled = String(api.scrollToMessage('future'))
      }}>Restore</button>
      {(['start', 'center', 'end', 'nearest'] as const).map(align => (
        <button key={align} onClick={() => api.scrollToMessage('three', { align, scrollMargin: 4 })}>
          {'Align ' + align}
        </button>
      ))}
      <button onClick={() => api.scrollToMessage('six', { scrollMargin: 4 })}>Align last</button>
      <output>{snapshot()}</output>
    </Scroller.Root>
  )
}

export default function ScrollerFixture() {
  return (
    <Scroller.Provider autoScroll scrollPreviousItemPeek={20}>
      <Transcript />
    </Scroller.Provider>
  )
}
