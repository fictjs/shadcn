import { $state } from 'fict'
import {
  MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem,
} from '@/components/ui/message-scroller'

export default function TurnAnchors() {
  let following = $state(false)
  let placed = $state(false)
  let height = $state(120)
  return (
    <>
      <MessageScrollerProvider autoScroll={following} scrollPreviousItemPeek={32}>
        <MessageScroller style={{ height: '200px' }}>
          <MessageScrollerViewport style={{ height: '200px', overflowY: 'auto' }}>
            <MessageScrollerContent>
              <MessageScrollerItem messageId="past" style={{ height: '640px' }}>Earlier messages</MessageScrollerItem>
              {placed ? (
                <>
                  <MessageScrollerItem messageId="request" scrollAnchor style={{ height: '80px' }}>Current request</MessageScrollerItem>
                  <MessageScrollerItem messageId="stream" style={{ height: height + 'px' }}>Reply</MessageScrollerItem>
                </>
              ) : null}
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </MessageScroller>
      </MessageScrollerProvider>
      <button onClick={() => { placed = true }}>Start turn</button>
      <button onClick={() => { height = 24 }}>Collapse</button>
      <button onClick={() => { height = 180 }}>Expand</button>
      <button onClick={() => { following = true }}>Auto scroll</button>
    </>
  )
}
