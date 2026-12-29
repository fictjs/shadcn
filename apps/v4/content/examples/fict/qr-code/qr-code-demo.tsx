import { $state } from 'fict'
import { Input } from '@/components/ui/input'
import { QRCode } from '@/components/ui/qr-code'

export default function QRCodeDemo() {
  let value = $state('https://fictjs.org/')
  return (
    <div class="grid w-full max-w-sm justify-items-center gap-4">
      <QRCode value={value} size={192} level="M" title="Share a link" />
      <Input aria-label="QR code text" maxLength={180} value={value} onInput={event => { value = event.currentTarget.value }} />
    </div>
  )
}
