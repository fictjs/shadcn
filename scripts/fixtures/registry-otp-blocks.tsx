import { createSignal } from 'fict/advanced'
import { Otp01Block } from '@/components/blocks/otp-01'

export default function OTPBlocksFixture() {
  const result = createSignal('')
  function verify(code: string) { result(code) }
  function resend() { result('sent') }
  return <div><Otp01Block onVerify={verify} onResend={resend} /><output>{result()}</output></div>
}
