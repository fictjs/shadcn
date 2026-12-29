import { createSignal } from 'fict/advanced'
import {
  InputOTP, InputOTPGroup, InputOTPSlot, REGEXP_ONLY_DIGITS,
} from '@/components/ui/input-otp'

export default function OTPTest() {
  const completed = createSignal('')
  return (
    <form aria-label="Verify" onSubmit={e => e.preventDefault()}>
      <InputOTP name="pin" maxLength={4} required pattern={REGEXP_ONLY_DIGITS} pasteTransformer={text => text.replace(/^pin/, '6')} onComplete={code => completed(code)}>
        <InputOTPGroup>
          {[0, 1, 2, 3].map(index => <InputOTPSlot index={index} />)}
        </InputOTPGroup>
      </InputOTP>
      <output>{completed()}</output>
      <button type="reset">Clear</button>
    </form>
  )
}
