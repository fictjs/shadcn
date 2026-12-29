import { createSignal } from 'fict/advanced'
import { QRCode } from '@/components/ui/qr-code'

export default function QRCodeFixture() {
  const text = createSignal('https://fictjs.org/')
  return (
    <div>
      <QRCode value={text} title="Connect device" size={192} level="Q" />
      <button onClick={() => text('Fict 示例 42')}>Change</button>
    </div>
  )
}
