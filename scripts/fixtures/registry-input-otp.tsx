import { createSignal } from 'fict/advanced'
import {
  InputOTP, InputOTPGroup, InputOTPSlot, REGEXP_ONLY_DIGITS,
} from '@/components/ui/input-otp'

const transform = (text: string) => text.replace(/^pin/, '6')

export default function OTPTest() {
  const completed = createSignal('')
  return (
    <form aria-label="Verify" onSubmit={e => e.preventDefault()}>
      <label for="account-pin">Account PIN</label>
      <InputOTP id="account-pin" containerId="pin-container" containerClassName="pin-group" name="pin" maxLength={4} required pattern={REGEXP_ONLY_DIGITS} pasteTransformer={transform} onComplete={code => completed(code)}>
        <InputOTPGroup>
          {[0, 1, 2, 3].map(index => <InputOTPSlot key={index} index={index} />)}
        </InputOTPGroup>
      </InputOTP>
      <output>{completed()}</output>
      <button type="reset">Clear</button>
      {(['ltr', 'rtl'] as const).map(dir => (
        <InputOTP key={dir} dir={dir} maxLength={4} aria-label={dir + ' code'} defaultValue="1234">
          <InputOTPGroup>
            <InputOTPSlot index={0} onKeyDown={event => { if (event.shiftKey) event.preventDefault() }} />
            <InputOTPSlot index={1} disabled />
          </InputOTPGroup>
          <InputOTPGroup>
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      ))}
    </form>
  )
}
